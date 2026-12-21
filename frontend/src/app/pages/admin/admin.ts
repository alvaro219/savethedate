import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import type { Subscription } from '@supabase/supabase-js';
import { Flourish } from '../../components/flourish';
import { SupabaseService } from '../../core/supabase';
import type { Attending } from '../../core/wedding.service';

export interface Rsvp {
  id: string;
  created_at: string;
  name: string;
  email: string | null;
  attending: Attending;
  guests: number;
  message: string | null;
  source: string;
}

type Filter = 'all' | Attending;
type State = 'loading' | 'signed-out' | 'forbidden' | 'ready';

export const ATTENDING_LABEL: Record<Attending, string> = { yes: 'Vienen', maybe: 'Quizás', no: 'No vienen' };

@Component({
  selector: 'app-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, RouterLink, Flourish],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnDestroy {
  private readonly supabase = inject(SupabaseService);
  private authSub?: Subscription;

  readonly labels = ATTENDING_LABEL;
  readonly state = signal<State>('loading');
  readonly userEmail = signal<string | null>(null);
  readonly rows = signal<Rsvp[]>([]);
  readonly error = signal<string | null>(null);
  readonly busy = signal(false);
  readonly refreshedAt = signal<Date | null>(null);

  // login
  email = '';
  password = '';
  readonly showPassword = signal(false);

  // filtros
  readonly filter = signal<Filter>('all');
  readonly query = signal('');

  readonly stats = computed(() => {
    const r = this.rows();
    const sum = (a: Attending) => r.filter(x => x.attending === a).reduce((n, x) => n + x.guests, 0);
    const count = (a: Attending) => r.filter(x => x.attending === a).length;
    return {
      total: r.length,
      yes: { count: count('yes'), people: sum('yes') },
      maybe: { count: count('maybe'), people: sum('maybe') },
      no: { count: count('no'), people: sum('no') },
    };
  });

  readonly visible = computed(() => {
    const f = this.filter();
    const q = this.normalize(this.query());
    return this.rows().filter(r =>
      (f === 'all' || r.attending === f) &&
      (!q || this.normalize(`${r.name} ${r.email ?? ''} ${r.message ?? ''}`).includes(q)),
    );
  });

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
    this.init();
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
  }

  private async init(): Promise<void> {
    const sb = await this.supabase.get();
    const { data } = await sb.auth.getSession();
    this.authSub = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        this.userEmail.set(null);
        this.rows.set([]);
        this.state.set('signed-out');
      }
    }).data.subscription;
    if (data.session) await this.afterLogin(data.session.user.email ?? null);
    else this.state.set('signed-out');
  }

  async login(): Promise<void> {
    if (!this.email || !this.password) return;
    this.busy.set(true);
    this.error.set(null);
    const sb = await this.supabase.get();
    const { data, error } = await sb.auth.signInWithPassword({ email: this.email.trim(), password: this.password });
    this.busy.set(false);
    if (error) {
      this.error.set(this.loginError(error));
      console.warn('Login Supabase:', error.status, (error as { code?: string }).code, error.message);
      return;
    }
    this.password = '';
    await this.afterLogin(data.user.email ?? null);
  }

  private loginError(error: { message: string; status?: number; code?: string }): string {
    switch (error.code) {
      case 'invalid_credentials':
        return 'Email o contraseña incorrectos.';
      case 'email_not_confirmed':
        return 'El usuario existe pero no está confirmado. En Supabase marca "Auto Confirm User" o confírmalo.';
      case 'over_request_rate_limit':
      case 'over_email_send_rate_limit':
        return 'Demasiados intentos. Espera unos minutos.';
      case 'email_provider_disabled':
        return 'El acceso con email está desactivado en Supabase (Authentication → Sign In / Providers → Email).';
    }
    return `No se ha podido entrar: ${error.message}${error.code ? ' (' + error.code + ')' : ''}`;
  }

  async logout(): Promise<void> {
    const sb = await this.supabase.get();
    await sb.auth.signOut();
    this.state.set('signed-out');
  }

  private async afterLogin(email: string | null): Promise<void> {
    this.userEmail.set(email);
    this.state.set('loading');
    const sb = await this.supabase.get();
    const { data: isAdmin, error } = await sb.rpc('is_save_the_date_admin');
    if (error || !isAdmin) {
      this.state.set('forbidden');
      return;
    }
    await this.load();
    this.state.set('ready');
  }

  async load(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    const sb = await this.supabase.get();
    const { data, error } = await sb
      .from('save_the_date_rsvps')
      .select('id, created_at, name, email, attending, guests, message, source')
      .order('created_at', { ascending: false });
    this.busy.set(false);
    if (error) {
      this.error.set('No se han podido cargar las respuestas.');
      return;
    }
    this.rows.set((data ?? []) as Rsvp[]);
    this.refreshedAt.set(new Date());
  }

  async remove(r: Rsvp): Promise<void> {
    if (!confirm(`¿Borrar la respuesta de «${r.name}»? No se puede deshacer.`)) return;
    const sb = await this.supabase.get();
    const { error } = await sb.from('save_the_date_rsvps').delete().eq('id', r.id);
    if (error) {
      this.error.set('No se ha podido borrar.');
      return;
    }
    this.rows.update(rows => rows.filter(x => x.id !== r.id));
  }

  exportCsv(): void {
    const head = ['Fecha', 'Nombre', 'Email', 'Respuesta', 'Personas', 'Mensaje'];
    const esc = (v: string | number | null) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = this.visible().map(r =>
      [new Date(r.created_at).toLocaleString('es-ES'), r.name, r.email, this.labels[r.attending], r.guests, r.message]
        .map(esc).join(';'),
    );
    // BOM para que Excel respete las tildes; ';' como separador (Excel en español)
    const blob = new Blob(['\uFEFF' + [head.map(esc).join(';'), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respuestas-save-the-date-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private normalize(s: string): string {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
}
