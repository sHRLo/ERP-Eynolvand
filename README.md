# ERP-Eynolvand

ERP-Eynolvand یک سامانه مدیریت منابع سازمانی با بک‌اند Django REST Framework و فرانت‌اند Next.js است.

## پیش‌نیازها

- Python 3.11 یا جدیدتر
- Node.js 20 یا جدیدتر
- npm

در Windows از PowerShell استفاده کنید.

## اجرای پروژه

پروژه شامل دو سرویس جداگانه است؛ پس از اجرای هر سرویس، پنجره ترمینال آن را باز نگه دارید.

### ۱. اجرای بک‌اند Django

در اولین ترمینال، از پوشه اصلی پروژه وارد پوشه بک‌اند شوید:

```powershell
cd D:\Projects\ERP-Eynolvand\backend
```

اگر محیط مجازی پروژه وجود دارد، آن را فعال کنید:

```powershell
.\env\Scripts\Activate.ps1
```

اگر فعال‌سازی محیط مجازی قدیمی یا خطا داد، یک محیط مجازی جدید بسازید:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

فایل تنظیمات نمونه را کپی کنید و در صورت نیاز مقادیر آن را تغییر دهید:

```powershell
Copy-Item .env.example .env
```

ساختار پایگاه داده را اعمال و داده‌های نمایشی را ایجاد کنید:

```powershell
python manage.py migrate
python manage.py seed_demo
```

سپس سرور بک‌اند را اجرا کنید:

```powershell
python manage.py runserver
```

بک‌اند روی آدرس‌های زیر در دسترس است:

- API: `http://127.0.0.1:8000`
- Swagger: `http://127.0.0.1:8000/api/docs/`
- پنل مدیریت Django: `http://127.0.0.1:8000/admin/`

### ۲. اجرای فرانت‌اند Next.js

در ترمینال دوم، وارد پوشه فرانت‌اند شوید و وابستگی‌ها را نصب کنید:

```powershell
cd D:\Projects\ERP-Eynolvand\frontend
npm install
```

فرانت‌اند با تنظیمات موجود در فایل `.env.local` به بک‌اند متصل است:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000
```

سرور توسعه را اجرا کنید:

```powershell
npm run dev
```

فرانت‌اند روی `http://localhost:3000` اجرا می‌شود.

## ورود به برنامه

با اجرای دستور `seed_demo` حساب نمایشی زیر ساخته می‌شود:

- نام کاربری: `admin`
- رمز عبور: `admin123`

صفحه ورود: `http://localhost:3000/login`

## دستورات مفید

### بک‌اند

```powershell
cd D:\Projects\ERP-Eynolvand\backend
python manage.py check
python manage.py test core
python manage.py spectacular --validate --file openapi.yml
```

### فرانت‌اند

```powershell
cd D:\Projects\ERP-Eynolvand\frontend
npm run lint
npm run build
npm start
```

## توقف پروژه

در هر ترمینال فعال، کلیدهای `Ctrl+C` را فشار دهید تا سرور مربوطه متوقف شود.