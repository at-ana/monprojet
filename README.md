# Employee Management System

This is a Django REST API backend with a React frontend application for managing employees, attendance, leaves, and payroll.

## Prerequisites

- Python 3.12 (or compatible version)
- Node.js and npm
- MySQL database server

## Project Structure

- **Backend**: Django REST Framework (in root directory)
- **Frontend**: React with Vite (in `frontend/` directory)

## Setup Instructions

### 1. Backend Setup (Django)

#### Activate Virtual Environment

On Windows (PowerShell):
```powershell
.\venv\Scripts\Activate.ps1
```

On Windows (Command Prompt):
```cmd
venv\Scripts\activate.bat
```

On Linux/Mac:
```bash
source venv/bin/activate
```

#### Install Dependencies

If dependencies are not installed:
```bash
pip install -r requirements.txt
```

#### Database Configuration

The project uses MySQL. Update your database credentials in `monprojet/settings.py` or create a `.env` file in the root directory:

```
DB_NAME=your_database_name
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DJANGO_SECRET_KEY=your_secret_key
DEBUG=True
```

#### Create Database

Make sure MySQL is running and create the database:
```sql
CREATE DATABASE your_database_name;
```

#### Run Migrations

```bash
python manage.py migrate
```

#### Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

#### Run Django Development Server

```bash
python manage.py runserver
```

The backend will be available at: `http://localhost:8000`

---

### 2. Frontend Setup (React)

#### Navigate to Frontend Directory

```bash
cd frontend
```

#### Install Dependencies

If dependencies are not installed:
```bash
npm install
```

#### Run Development Server

```bash
npm run dev
```

The frontend will be available at: `http://localhost:5173` (Vite default port)

---

## Running the Complete Application

You need to run both servers simultaneously:

### Terminal 1 - Backend (Django)
```bash
# Activate virtual environment (if not already activated)
.\venv\Scripts\Activate.ps1  # Windows PowerShell
# or
venv\Scripts\activate.bat    # Windows CMD
# or
source venv/bin/activate     # Linux/Mac

# Run Django server
python manage.py runserver
```

### Terminal 2 - Frontend (React)
```bash
cd frontend
npm run dev
```

---

## Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api/
- **Django Admin** (if superuser created): http://localhost:8000/admin/

---

## Additional Commands

### Backend
- `python manage.py makemigrations` - Create migration files
- `python manage.py migrate` - Apply database migrations
- `python manage.py collectstatic` - Collect static files for production
- `python manage.py createsuperuser` - Create admin user

### Frontend
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

---

## Notes

- Make sure MySQL is running before starting the Django server
- CORS is configured to allow requests from `localhost:5173` and `localhost:3000`
- The frontend API is configured to connect to `http://localhost:8000/api/`
- Check `monprojet/settings.py` for additional configuration options

