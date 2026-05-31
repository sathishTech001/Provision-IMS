# Provision IMS — Getting Started

## Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0 running locally

## 1. Start the Backend (Spring Boot)

```powershell
cd provision-backend
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**  
MySQL database `provision_db` is auto-created on first run.  
Seed data (users, categories, suppliers, products) is auto-loaded.

## 2. Start the Frontend (React + Vite)

```powershell
cd provision-frontend
npm run dev
```

Frontend opens at **http://localhost:5173**

---

## Default Login Credentials

| Role    | Email                   | Password      |
|---------|-------------------------|---------------|
| Admin   | admin@provision.com     | Admin@123     |
| Manager | manager@provision.com   | Manager@123   |
| Staff   | staff@provision.com     | Staff@123     |

---

## Project Structure

```
provision_project/
├── provision-backend/         # Spring Boot (Java 17 + MySQL)
│   ├── src/main/java/com/provision/inventory/
│   │   ├── config/            # SecurityConfig, WebConfig, DataSeeder
│   │   ├── controller/        # REST endpoints
│   │   ├── dto/               # Request/Response DTOs
│   │   ├── entity/            # JPA entities
│   │   ├── exception/         # GlobalExceptionHandler
│   │   ├── repository/        # Spring Data JPA repos
│   │   ├── security/          # JWT, Filter, UserDetailsService
│   │   └── service/           # Business logic
│   └── src/main/resources/
│       └── application.yml    # Config (DB, JWT, upload path)
│
└── provision-frontend/        # React 18 + Vite + MUI v5
    └── src/
        ├── api/               # Axios + all API functions
        ├── app/               # Redux store
        ├── components/        # Layout (Sidebar, Topbar), ProductCard
        ├── features/          # Redux slices
        ├── pages/             # All page components
        │   ├── auth/          # LoginPage
        │   ├── dashboard/     # DashboardPage
        │   ├── products/      # List, Detail, Form
        │   ├── inventory/     # StockIn, StockOut, History
        │   ├── categories/    # CategoriesPage (+ Suppliers)
        │   ├── monitoring/    # MonitoringPage
        │   ├── reports/       # ReportsPage
        │   └── users/         # UsersPage
        ├── routes/            # ProtectedRoute
        └── theme/             # MUI theme (light/dark)
```

## API Base URL
All APIs are available at: `http://localhost:8080/api`

## Features Implemented
- ✅ JWT Authentication (login, role-based access)
- ✅ Product management (CRUD + image upload)
- ✅ Stock In / Stock Out / Adjustment
- ✅ Stock movement history with pagination
- ✅ Dashboard with stats cards + Recharts
- ✅ Product detail with timeline
- ✅ Category & Supplier management
- ✅ Low stock / Out of stock monitoring
- ✅ Reports & Analytics with charts
- ✅ User management (Admin only)
- ✅ Dark mode toggle (persisted)
- ✅ Loading skeletons
- ✅ Toast notifications
- ✅ Role-based UI (Admin/Manager/Staff)
