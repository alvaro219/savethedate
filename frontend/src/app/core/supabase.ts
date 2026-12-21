import { Injectable } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

/** Cliente único de Supabase, cargado bajo demanda (no pesa en la carga inicial de la web). */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private client?: Promise<SupabaseClient>;

  get(): Promise<SupabaseClient> {
    this.client ??= import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(environment.supabaseUrl, environment.supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'std-admin-session' },
      }),
    );
    return this.client;
  }
}
