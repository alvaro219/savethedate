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


## Panel de respuestas (`/admin`)

https://alvaro219.github.io/savethedate/admin: recuento (vienen / quizás / no), lista con búsqueda y filtros,
exportar a CSV (para Excel) y borrar respuestas. Se entra con un usuario de Supabase Auth que esté en la lista
de administradores.

Configuración (una sola vez):

1. Ejecuta [`supabase/migrations/20261221_save_the_date_admin.sql`](supabase/migrations/20261221_save_the_date_admin.sql) en el SQL Editor.
2. **Authentication → Users → Add user → Create new user**: tu email y una contraseña, con *Auto Confirm User* marcado.
3. Da acceso a ese email:
   ```sql
   insert into public.save_the_date_admins (email) values ('tu-email@ejemplo.com');
   ```
4. Recomendado: **Authentication → Sign In / Providers → desactiva "Allow new users to sign up"**, para que nadie más pueda crear cuentas.
   (Aunque las creen, no verían nada: solo los emails de `save_the_date_admins` pueden leer respuestas.)

## 2. Frontend (Angular)

```bash
cd frontend
npm install
npm start            # http://localhost:4200  (usa la API en http://localhost:8000/api)
```

- Imagen de la invitación: `frontend/public/invitacion.jpg` (generada desde el PDF original de `frontend/assets/` con `pdftoppm -jpeg -jpegopt quality=88 -scale-to-x 1240 -scale-to-y -1 -singlefile assets/STDBUENO_A6_300dpi.pdf public/invitacion`) y `frontend/public/save-the-date.pdf`.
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
