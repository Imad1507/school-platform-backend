# 🏫 School Platform — Backend

A RESTful API for managing private schools, built with Node.js, Express, PostgreSQL, and Prisma ORM.

## Features

- JWT Authentication with role-based access control (Admin, Teacher, Parent, Student)
- School, class, and subject management
- Student and teacher management
- Grade tracking
- Absence tracking with justification system

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** JWT + bcryptjs

## Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL

### Installation

```bash
git clone https://github.com/Imad1507/school-platform-backend.git
cd school-platform-backend
npm install
```

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/school_platform?schema=public"
JWT_SECRET="your_jwt_secret"
PORT=5000
```

### Run Migrations

```bash
npx prisma migrate dev
```

### Start Server

```bash
npm run dev
```

## API Endpoints

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/users/me | Get profile | All |
| GET | /api/schools | Get all schools | All |
| POST | /api/schools | Create school | Admin |
| POST | /api/schools/:id/classes | Create class | Admin |
| POST | /api/schools/:id/classes/:id/subjects | Create subject | Admin |
| GET | /api/students | Get all students | Admin, Teacher |
| POST | /api/students | Create student | Admin |
| GET | /api/teachers | Get all teachers | Admin |
| POST | /api/teachers | Create teacher | Admin |
| GET | /api/grades/student/:id | Get student grades | All |
| POST | /api/grades | Add grade | Admin, Teacher |
| GET | /api/absences/student/:id | Get student absences | All |
| POST | /api/absences | Add absence | Admin, Teacher |

## Author

**Imadeddine** — Full-Stack Developer
[GitHub](https://github.com/Imad1507)
