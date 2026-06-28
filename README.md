# Employee Management System

<div align="center">
  <p><strong>Full-Stack HR Platform for Employees, Attendance, Leaves & Payroll</strong></p>

  [![Django](https://img.shields.io/badge/Django-REST%20Framework-092E20?logo=django)](https://www.djangoproject.com/)
  [![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react)](https://reactjs.org/)
  [![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python)](https://www.python.org/)
  [![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql)](https://www.mysql.com/)
</div>

## 🎯 Overview

**Employee Management System** is a full-stack HR application that centralizes employee records, attendance tracking, leave management, and payroll — all accessible through a clean React interface backed by a Django REST API.

---

## 🏗️ Architecture

### Backend Stack
| Technology | Role |
|---|---|
| Django + Django REST Framework | API server, ORM, admin interface |
| MySQL | Primary database |
| Python 3.12 | Runtime |

### Frontend Stack
| Technology | Role |
|---|---|
| React 18 | UI framework |
| Vite | Dev server & build tool |
| ESLint | Linting |

### Project Layout
```
/                   ← Django backend (root)
├── monprojet/      ← Django settings & URLs
├── manage.py
├── requirements.txt
└── frontend/       ← React + Vite app
    ├── src/
    └── package.json
```

---

## ⚙️ Setup

### Prerequisites
- Python 3.12
- Node.js + npm
- MySQL server running

### 1. Backend (Django)

**Activate the virtual environment:**
```bash
# Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Windows (CMD)
venv\Scripts\activate.bat

# Linux / macOS
source venv/bin/activate
```

**Install dependencies:**
```bash
pip install -r requirements.txt
```

**Configure environment — create a `.env` in the project root:**
```env
DB_NAME=your_database_name
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DJANGO_SECRET_KEY=your_secret_key
DEBUG=True
```

**Create the database and run migrations:**
```sql
CREATE DATABASE your_database_name;
```
```bash
python manage.py migrate
```

**Start the server:**
```bash
python manage.py runserver
# → http://localhost:8000
```

---

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 🚀 Running the Full Application

Open two terminals and run both servers simultaneously.

**Terminal 1 — Backend:**
```bash
source venv/bin/activate   # or Windows equivalent
python manage.py runserver
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/ |
| Django Admin | http://localhost:8000/admin/ |

---

## 🛠️ Common Commands

**Backend:**
```bash
python manage.py makemigrations   # Generate migration files
python manage.py migrate          # Apply migrations
python manage.py createsuperuser  # Create admin user
python manage.py collectstatic    # Collect static files (production)
```

**Frontend:**
```bash
npm run build     # Production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

---

## 🛡️ Notes

- ✅ MySQL must be running before starting the Django server
- ✅ CORS is pre-configured for `localhost:5173` and `localhost:3000`
- ✅ The frontend points to `http://localhost:8000/api/` by default
- ✅ Additional settings available in `monprojet/settings.py`

---

## 📄 License

Ce projet est développé à des fins éducatives dans le cadre de la Licence Génie Logiciel - Faculté des sciences et techniques Errachidia.

---

## Enterprise Migration Docs (PFE)

To evolve this monolith into an enterprise architecture step by step, use:

- `docs/architecture/01-target-architecture.md` — target microservices architecture and design principles
- `docs/architecture/02-migration-roadmap.md` — migration waves and acceptance criteria
- `docs/architecture/03-wave0-implementation-backlog.md` — actionable Wave 0 implementation backlog
