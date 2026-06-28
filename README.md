# SkyVibe 

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Django](https://img.shields.io/badge/django-%23092E20.svg?style=for-the-badge&logo=django&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/nginx-%23009639.svg?style=for-the-badge&logo=nginx&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

SkyVibe is a modern, containerized full-stack weather application. While it features real-time weather tracking, the core engineering focus of this project is a **custom-built, highly secure authentication and identity management pipeline** built completely from scratch without relying on third-party auth libraries like Djoser or NextAuth. 

This project demonstrates a deep understanding of stateless vs. stateful authentication, network security, and modern DevOps deployment strategies.

---

## Architecture & Engineering Choices

### 1. The Backend (Django & Python)
The backend operates as a pure API, built with Django. Instead of using Django Rest Framework (DRF) abstractions, the API is built using native JSON responses to demonstrate core HTTP protocol understanding.

* **Custom User Model (`AbstractUser`):** Overrode the default Django authentication behavior to use `email` as the primary `USERNAME_FIELD` while extending the schema with an `is_email_verified` boolean to lock down unverified accounts.
* **Function-Based Views (FBVs):** Opted for FBVs configured with `@require_POST` and `@require_GET` decorators over Class-Based Views (CBVs). This architectural choice was made to maintain explicit, granular control over the complex authentication, token-generation, and payload-parsing logic without the "magic" abstraction overhead of CBVs.
* **Session-Based Auth vs. JWTs:** Consciously chose Django's native session-based authentication over JWTs (JSON Web Tokens). By using `SESSION_COOKIE_HTTPONLY = True`, the application is completely immune to Cross-Site Scripting (XSS) attacks trying to steal local storage tokens.
* **CSRF Protection Strategy:** Implemented a two-step CSRF pipeline. A dedicated endpoint (`/api/users/csrf/`) securely issues the initial `csrftoken` to the React frontend, which is then dynamically attached to the headers of all subsequent mutating (`POST`) requests.
* **Transactional Email Pipeline:** Built a custom SMTP pipeline using Python's `send_mail` and Django's `default_token_generator` to create cryptographically signed, one-time-use links (`uidb64` + `token`) for both Email Verification and Password Resets.

### 2. The Frontend (React & Vite)
The frontend is a strictly typed, high-performance Single Page Application (SPA) designed to seamlessly consume the Django API while providing a fluid user experience.

* **Context API for State:** Authentication state is managed globally via a custom `AuthContext`. It actively listens to the backend's `/check-auth/` endpoint to persistently verify HTTP-only cookies across browser refreshes.
* **Protected Routing:** Utilizes `react-router-dom` to create middleware-style route guards. Unauthenticated users are hard-redirected to `/login`, and unverified users are restricted from the main dashboard.
* **Tailwind CSS v4 (Glassmorphism):** The UI is completely custom-designed utilizing Tailwind's utility classes to create a modern "frosted glass" aesthetic (`backdrop-blur`, semi-transparent backgrounds) that dynamically adapts to device viewports.
* **Axios/Fetch Wrapper:** Built a custom API service (`apiRequest`) that automatically attaches the CSRF token and `credentials: 'include'` to every outgoing request, ensuring smooth communication with the secure Django session backend.

### 3. DevOps & Containerization (Docker)
The entire application is fully containerized for predictable, reproducible deployments across any environment, utilizing Docker Compose to orchestrate the microservices.

* **Multi-Stage Frontend Build:** The React application does not run Vite in production. The `Dockerfile` uses a multi-stage approach:
    1.  **Builder Stage:** Uses `node:20-slim` to install dependencies and compile the optimized static assets via `npm run build`. (Slim is used over Alpine here to prevent `musl` vs `glibc` binary conflicts with Rollup/Vite).
    2.  **Production Stage:** Copies only the lightweight compiled `/dist` folder into an ultra-fast `nginx:alpine` web server.
* **Nginx Reverse Proxy:** The Nginx container acts as the entry point for the application. It serves the React static files and is configured via a custom `nginx.conf` to automatically reverse-proxy all `/api/` traffic directly to the internal Django container, bypassing CORS issues entirely in production.
* **Database Volume Management:** The SQLite database is carefully configured within the Docker network to avoid cross-OS (Windows/Linux) file-locking deadlocks, ensuring stable write operations during user registration.

---

## API Reference

| Method | Endpoint | Purpose | Security / Decorator |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/csrf/` | Issues initial CSRF token | `@ensure_csrf_cookie` |
| `POST` | `/api/users/register/` | Creates inactive user, fires SMTP verification | `@csrf_protect` |
| `POST` | `/api/users/verify-email/<uid>/<token>/` | Decodes base64 UID, validates token, sets active | `None` (Public link) |
| `POST` | `/api/users/login/` | Validates credentials, issues HTTP-only session | `@csrf_protect` |
| `GET` | `/api/users/check-auth/` | Validates active session cookie | Session Required |
| `POST` | `/api/users/logout/` | Destroys session, revokes cookies | Session Required |
| `POST` | `/api/users/request-password-reset/`| Generates token, fires SMTP reset link | `None` (Fail-silent) |
| `POST` | `/api/users/reset-password/<uid>/<token>/`| Validates token, hashes & saves new password | `None` (Public link) |

---

## Quick Start (Local Deployment)

### 1. Clone & Configure
```bash
git clone https://github.com/Sadra-Madayeni/SkyVibe.git
cd SkyVibe
```

### 2. Create a .env file in the backend/ directory
```bash 
SECRET_KEY=your_django_secret_key
DEBUG=True
OPENWEATHER_API_KEY=your_weather_api_key
EMAIL_HOST_USER=your_mailtrap_user
EMAIL_HOST_PASSWORD=your_mailtrap_password
```
### 3. Launch the Stack
#### Make sure Docker Desktop is running, then execute
```bash 
docker compose up --build
```
### The application will be instantly available at http://localhost:5173.