import { Injectable, signal } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { DEFAULT_EVENT, WeddingEvent } from './event';

export type Attending = 'yes' | 'no' | 'maybe';

export interface RsvpPayload {
  name: string;
  email: string | null;
  attending: Attending;
  guests: number;
  message: string | null;
  website?: string; // honeypot
}

export class RsvpError extends Error {
  constructor(message: string, public readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

/**
 * Habla con la API Laravel si `environment.apiUrl` está definida; si no
 * (p. ej. en GitHub Pages sin backend desplegado), usa Supabase directamente.
 */
@Injectable({ providedIn: 'root' })
export class WeddingService {
  private readonly api = environment.apiUrl.replace(/\/$/, '');
  private supabase: SupabaseClient | null = null;

  readonly event = signal<WeddingEvent>(DEFAULT_EVENT);

  async loadEvent(): Promise<void> {
    if (!this.api) return;
    try {
      const res = await fetch(`${this.api}/event`, { headers: { Accept: 'application/json' } });
      if (res.ok) this.event.set({ ...DEFAULT_EVENT, ...(await res.json()) });
    } catch {
      /* sin API: nos quedamos con los datos por defecto */
    }
  }

  async sendRsvp(payload: RsvpPayload): Promise<void> {
    if (payload.website) return; // bot: fingimos éxito
    return this.api ? this.sendViaApi(payload) : this.sendViaSupabase(payload);
  }

  private async sendViaApi(payload: RsvpPayload): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`${this.api}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new RsvpError('No hay conexión. Inténtalo de nuevo en un momento.');
    }
    if (res.ok) return;

    const body = await res.json().catch(() => ({}));
    if (res.status === 422 && body.errors) {
      const fields: Record<string, string> = {};
      for (const [k, v] of Object.entries(body.errors as Record<string, string[]>)) fields[k] = v[0];
      throw new RsvpError('Revisa los campos marcados.', fields);
    }
    if (res.status === 429) throw new RsvpError('Demasiados intentos. Espera un minuto.');
    throw new RsvpError(body.message ?? 'No hemos podido guardar tu respuesta.');
  }

  private async sendViaSupabase(payload: RsvpPayload): Promise<void> {
    if (!this.supabase) {
      const { createClient } = await import('@supabase/supabase-js');
      this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    const { error } = await this.supabase.from('save_the_date_rsvps').insert({
      name: payload.name,
      email: payload.email,
      attending: payload.attending,
      guests: payload.attending === 'no' ? 1 : payload.guests,
      message: payload.message,
      source: 'web',
    });
    if (error) {
      console.error(error);
      throw new RsvpError('No hemos podido guardar tu respuesta. Inténtalo más tarde.');
    }
  }
}
