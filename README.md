# 💍 Save the Date · A & C — 14.10.2028

Web sencilla y elegante para compartir el *Save the Date* de la boda: portada con cuenta atrás,
la invitación, los lugares (con enlace a Google Maps), botones para añadir la fecha al calendario y
un pequeño formulario para que los invitados confirmen si podrán venir.

**Web:** https://alvaro219.github.io/savethedate/

## Stack

| Parte | Tecnología | Carpeta |
|---|---|---|
| Frontend | Angular 21 (standalone, signals, zoneless) + SCSS | [`frontend/`](frontend) |
| API | Laravel 13 (PHP 8.4) | [`backend/`](backend) |
| Base de datos | Supabase (PostgreSQL + RLS) | [`supabase/`](supabase) |
| Deploy | GitHub Pages (frontend) vía GitHub Actions | [`.github/workflows`](.github/workflows) |

```
Angular ──► Laravel API (/api/event, /api/rsvp) ──► Supabase REST
   └─────────────── (sin API configurada) ─────────► Supabase (anon key, solo INSERT)
```

El frontend usa la API Laravel si `apiUrl` está definida en `frontend/src/environments/`.
Si está vacía (como en producción en GitHub Pages, que no ejecuta PHP), guarda las respuestas
directamente en Supabase con la *anon key*: la tabla solo permite **insertar**, nunca leer.

## 1. Supabase

Ejecuta en **Supabase → SQL Editor** (es idempotente):

- [`supabase/migrations/20261221_save_the_date_rsvps.sql`](supabase/migrations/20261221_save_the_date_rsvps.sql)

Crea la tabla `save_the_date_rsvps` y la vista `save_the_date_summary`. Las respuestas se consultan en
**Table Editor** o con:

```sql
select * from save_the_date_rsvps order by created_at desc;
select * from save_the_date_summary;
```

## 2. Frontend (Angular)

```bash
cd frontend
npm install
npm start            # http://localhost:4200  (usa la API en http://localhost:8000/api)
```

- Imagen de la invitación: `frontend/public/invitacion.png` (sustitúyela por una versión en alta resolución con el mismo nombre).
- Textos y lugares por defecto: `frontend/src/app/core/event.ts`.

## 3. API (Laravel)

```bash
cd backend
composer install
cp .env.example .env && php artisan key:generate
# rellena SUPABASE_ANON_KEY (o SUPABASE_SERVICE_KEY, solo en servidor)
php artisan serve    # http://localhost:8000
php artisan test
```

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/event` | Datos del evento (configurables con variables `WEDDING_*` en `.env`) |
| POST | `/api/rsvp` | Guarda una respuesta: `name`, `email?`, `attending` (`yes`/`no`/`maybe`), `guests` (1-10), `message?` |

Incluye validación, límite de 5 envíos/minuto por IP, campo trampa anti-bots y CORS restringido
(`CORS_ALLOWED_ORIGINS`).

> **Windows:** si al guardar ves `cURL error 60: SSL certificate problem`, descarga
> [cacert.pem](https://curl.se/ca/cacert.pem) y añade `curl.cainfo="C:\php\cacert.pem"` a `php.ini`.

Para usar la API en producción, despliega `backend/` en un hosting con PHP 8.4 (document root en
`backend/public`) y pon su URL en `frontend/src/environments/environment.prod.ts → apiUrl`.

## 4. Deploy

Cada push a `main` que toque `frontend/` publica la web en GitHub Pages
(`.github/workflows/deploy.yml`). Los tests de Laravel se ejecutan en `.github/workflows/backend.yml`.
