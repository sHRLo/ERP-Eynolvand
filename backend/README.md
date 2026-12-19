# ERP Eynolvand Django backend

This backend implements the REST API consumed by the Next.js frontend.

## Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The API is available at `http://127.0.0.1:8000`. The frontend already points
to this address through `NEXT_PUBLIC_API_URL`.

## Demo login

The seed command creates:

- Username: `admin`
- Password: `admin123`
- A superadmin role and staff profile
- Basic product groups, units, warehouses, and permissions

Use a strong password in production and set `DJANGO_SECRET_KEY`.

## Useful commands

```powershell
python manage.py check
python manage.py test core
python manage.py spectacular --validate --file openapi.yml
```

## Production notes

- Set `DJANGO_DEBUG=0`.
- Set `DJANGO_ALLOWED_HOSTS` to your real domains.
- Set `CORS_ALLOWED_ORIGINS` and set `CORS_ALLOW_ALL_ORIGINS=0`.
- Use PostgreSQL or another production database instead of SQLite.
- Use a secret manager for `DJANGO_SECRET_KEY`.

