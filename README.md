# Users & Roles — React (Vite, TS) + Laravel (Sail)

A small full-stack app where a **User** can have **multiple Roles** (**Author**, **Editor**, **Subscriber**, **Administrator**).  
**Frontend:** React **v17** + Vite + **TypeScript** + Tailwind + react-router-dom + react-hot-toast  
**Backend:** **Laravel** (Sail, Docker, MySQL) — many-to-many `users ↔ roles` via pivot `role_user`.

---

## 📑 Table of Contents

1. [Overview](#overview)
2. [Setup Instructions](#setup-instructions)
   - [Backend (Laravel + Sail)](#backend-laravel--sail)
   - [Frontend (Vite + React v17 + TS)](#frontend-vite--react-v17--ts)
3. [Environment Variables](#environment-variables)
4. [API Behaviors](#api-behaviors)
5. [Key Design & Logic Decisions](#key-design--logic-decisions)

---

## Overview

This dashboard lets you:

- **Create** users with **full name**, **email**, and one or more **roles**.
- **View** users grouped by role (**Author / Editor / Subscriber / Administrator**) with a fast grouped endpoint.
- **Edit** an existing user (name & roles) via modal dialog.
- Enjoy a **polished UI** (Tailwind), **toasts**, and **animated modal**.

---

## Setup Instructions

### Backend (Laravel + Sail)

> **Assumption:** Docker & Docker Compose are installed.

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

**Start Sail (Dockerized stack):**

```bash
# Optional convenience alias
alias sail='[ -f sail ] && sh sail || sh vendor/bin/sail'

# Boot containers (nginx, php-fpm, mysql, etc.)
sail up -d
```

**Run migrations & seed the 4 roles:**

```bash
sail artisan migrate --seed
```

**Default URLs (Sail):**

- API base: `http://localhost` (nginx in the Sail container)
- API routes under: `http://localhost/api/*`

> If you changed ports in `docker-compose.yml`, adjust `APP_URL` and the frontend `VITE_API_BASE_URL` accordingly.

**CORS (important for Vite dev):**
`config/cors.php` should allow:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:5173', 'http://127.0.0.1:5173'],
```

Then:

```bash
sail artisan config:clear
```

---

### Frontend (Vite + React v17 + TS)

```bash
cd frontend
cp .env.example .env        # set VITE_API_BASE_URL (see below)
npm install
npm run dev                 # http://localhost:5173
```

---

## Environment Variables

### `backend/.env.example`

```env
APP_NAME="Assignment"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost

LOG_CHANNEL=stack
LOG_LEVEL=debug

# Sail defaults
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=laravel
DB_USERNAME=sail
DB_PASSWORD=password
```

### `frontend/.env.example`

```env
# Vite exposes only variables prefixed with VITE_
VITE_API_BASE_URL=http://localhost


Importing Env variable in code:

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
```

---

## API Behaviors

**Base:** `${APP_URL}/api` (Sail default: `http://localhost/api`)

- `GET /users`
  Fetch users saved in the database.

- `POST /users`
  Create a user with multiple roles:

  ```json
  {
    "full_name": "Jane Doe",
    "email": "jane@example.com",
    "roles": [1, 2]  // These numbers indicate the role's id. (ex: Author -> 1, Editor -> 2)
  }
  ```

- `PUT /users/{id}`
  Update name/roles:

  ```json
  { 
    "full_name": "New Name", 
    "roles": [1, 3]
  }
  ```

> Backend attaches roles via `$user->roles()->sync($roles)` and validates:
>
> - `full_name` required, `email` required/unique (on create),
> - `roles` is an array of valid role IDs (1–4).

## Key Design & Logic Decisions

* **React v17 + Hooks + TypeScript** for predictable, typed UI code.
* **Vite dev server** for instant HMR; API base is injected via `VITE_API_BASE_URL`.
* **UI/UX**

  * Tailwind design system with a clean “glass” aesthetic.
  * **Role chips** (toggle; accessible `aria-pressed` state).
  * **Toast notifications** (react-hot-toast) for success/failure.
  * **Animated modal** (fade/scale) for editing a user.
  * Navbar hover turns each link into a full-height rectangle highlight.
* **DB Modeling**

  * `users`, `roles`, pivot `role_user` (composite key `role_id`, `user_id`).
  * Seeder ensures exactly four roles exist (Author / Editor / Subscriber / Administrator).

---