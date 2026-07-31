# ProjectHub – Enterprise Project Management System

ProjectHub is a modern, enterprise-ready full-stack application built to manage projects, tasks, team member allocations, and performance tracking. It is structured using Clean Architecture, utilizing MVC on the backend and a robust component/context hierarchy on the frontend.

---

## 🚀 Tech Stack

### Backend
*   **Node.js & Express.js**: High-performance RESTful API server.
*   **MySQL**: Relational database handling complex queries, transactional updates, and integrity constraints.
*   **JWT & bcryptjs**: Secure stateless authentication and credential encryption.
*   **express-validator**: Schema-based request body validation middleware.
*   **Multer**: Secure local file upload pipeline for task attachments.

### Frontend
*   **React.js (Vite)**: Clean functional components with optimized rendering.
*   **React Router DOM**: Secure route management with Protected Route guards.
*   **Axios**: Central API client configuration with authentication request interceptors.
*   **Tailwind CSS v4**: Premium dark mode layout styling utilizing modern glassmorphism design tokens.
*   **React Hook Form**: Form validator checkups.
*   **Context API**: Global auth session management.

---

## 📂 Repository Layout

```
├── backend/                  # RESTful API Express Server
│   ├── config/               # Database pool and schema scripts
│   ├── controllers/          # Request handlers mapping HTTP states
│   ├── middleware/           # JWT authenticators, upload filters, and error handlers
│   ├── models/               # Direct MySQL database query layer
│   ├── routes/               # Express endpoints routers
│   ├── services/             # Core business logic processing
│   ├── validators/           # express-validator payload checking
│   └── uploads/              # Local storage for task files
└── client/                   # React SPA Frontend Client
    ├── src/
    │   ├── components/       # Reusable layout guards
    │   ├── context/          # Auth context state wrappers
    │   ├── layouts/          # Responsive navigation sidebars and headers
    │   ├── pages/            # Core dashboard, boards, settings, and tables
    │   └── services/         # Axios API service endpoints wrappers
```

---

## 🗄️ Database Quick Setup (MySQL)

Create your database and run the schema migrations script:

```bash
# 1. Create the MySQL database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS projecthub;"

# 2. Import the schema script (seeds default roles and creates indexes)
mysql -u root -p projecthub < backend/config/schema.sql
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=projecthub
DB_PORT=3306
JWT_SECRET=supersecretjwtkeyforprojecthubenterprise123!
JWT_EXPIRE=24h
```

---

## 🏃 Local Development Run Guide

### 1. Spin up the API Server
```bash
cd backend
npm install
node server.js
```
*The server will run on `http://localhost:5000`.*

### 2. Spin up the React App
```bash
cd client
npm install
npm run dev
```
*The React client will run on `http://localhost:5173`.*

---

## 🔒 Role-Based Permissions Summary

*   **Admin**: Total administrative controls. Can create/edit/delete users, manage projects, view reports, and delete any resource.
*   **Manager**: Can create projects, allocate team members, create tasks, and view analytics reports.
*   **Developer**: Can view assigned projects, update tasks status on the Kanban Board (drag-and-drop), add comments, and upload task attachments.
