# HRMS Portal

HRMS Portal is a full-stack Human Resource Management System for managing employees, departments, attendance, leave, projects, meetings, holidays, notifications, and role-based operations.

The application supports four roles: **Admin**, **HR**, **Manager**, and **Employee**. It uses invitation-based account activation so passwords are never assigned or stored in plain text by an administrator.

## Highlights

- Role-based dashboards and route protection
- JWT authentication stored in an HTTP-only cookie
- One-time account activation and password reset flows
- Employee, department, and manager-reporting management
- Check-in/check-out attendance tracking
- Leave requests, reviewer queues, and approval workflow
- Project assignment and team management
- Meeting scheduling and participant responses
- Company holiday calendar with multiple holiday types
- In-app notifications and optional email notifications

## Architecture

```mermaid
flowchart LR
    U[User browser] -->|HTTPS| F[React + Vite frontend]
    F -->|REST API + credentials| B[Spring Boot backend]
    B -->|JPA / Hibernate| D[(MySQL)]
    B -->|Optional| M[SMTP provider]

    subgraph Frontend
        F
        R[React Router]
        A[Axios API client]
        R --> A
    end

    subgraph Backend
        B
        S[Spring Security]
        J[JWT filter]
        C[Controllers]
        SV[Services]
        RP[Repositories]
        S --> J --> C --> SV --> RP
    end
```

### Request flow

```mermaid
sequenceDiagram
    participant User
    participant UI as React frontend
    participant API as Spring Boot API
    participant DB as MySQL

    User->>UI: Submit action
    UI->>API: HTTPS request with cookie credentials
    API->>API: CORS, rate-limit, and JWT checks
    API->>DB: Read or update data
    DB-->>API: Result
    API-->>UI: JSON response / Set-Cookie
    UI-->>User: Updated page state
```

## Role model

| Role | Main responsibilities |
| --- | --- |
| Admin | Initial platform administration, HR provisioning, organization-wide dashboard, employee administration |
| HR | Employee and department management, manager assignment, leave review, holidays, meetings, projects |
| Manager | Direct-report oversight, leave review, project and meeting participation |
| Employee | Profile, attendance, leave, assigned projects, meetings, and notifications |

## Account activation workflow

```mermaid
sequenceDiagram
    participant Admin as Admin / HR
    participant API as HRMS API
    participant DB as MySQL
    participant Employee

    Admin->>API: Create employee or HR account
    API->>DB: Create employee + locked pending user account
    API-->>Admin: Return one-time activation URL
    Admin->>Employee: Share activation URL securely
    Employee->>API: Set password with activation token
    API->>DB: Hash password, enable account, clear token
    API-->>Employee: Account activated
    Employee->>API: Log in
    API-->>Employee: HTTP-only JWT cookie
```

The first administrator is created once through `POST /api/initial-admin-setup` when no Admin account exists. That endpoint requires `INITIAL_ADMIN_SETUP_SECRET`.

## Core data relationships

```mermaid
erDiagram
    EMPLOYEE ||--|| USER_ACCOUNT : owns
    DEPARTMENT ||--o{ EMPLOYEE : contains
    EMPLOYEE ||--o{ EMPLOYEE : manages
    EMPLOYEE ||--o{ ATTENDANCE : records
    EMPLOYEE ||--o{ LEAVE : requests
    EMPLOYEE ||--o{ EMPLOYEE_PROJECT : receives
    PROJECT ||--o{ EMPLOYEE_PROJECT : includes
    EMPLOYEE ||--o{ MEETING : organizes
    MEETING ||--o{ MEETING_PARTICIPANT : has
    EMPLOYEE ||--o{ MEETING_PARTICIPANT : attends
    EMPLOYEE ||--o{ NOTIFICATION : receives
```

## Repository structure

```text
EMS-FullStack/
├── ems-frontend/                 # React + Vite single-page application
│   ├── src/
│   │   ├── components/            # Reusable UI and protected UI components
│   │   ├── context/               # Authentication and sidebar state
│   │   ├── pages/                 # Role dashboards and feature pages
│   │   ├── services/              # Axios-based API clients
│   │   ├── App.jsx                # Routes and role guards
│   │   └── main.jsx
│   └── package.json
│
├── ems-backend/                  # Spring Boot REST API
│   ├── src/main/java/com/EMS/ems_backend/
│   │   ├── controller/            # REST endpoints
│   │   ├── service/               # Business rules and workflows
│   │   ├── repository/            # Spring Data JPA access
│   │   ├── entity/                # JPA domain model
│   │   ├── dto/                   # Request and response models
│   │   ├── mapper/                # Entity/DTO mapping
│   │   ├── security/              # JWT, CORS, security, rate limiting
│   │   └── exception/             # Centralized API error handling
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
└── README.md
```

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS, Bootstrap |
| Backend | Java 21, Spring Boot 3, Spring Security, Spring Data JPA |
| Database | MySQL 8 |
| Authentication | JWT, BCrypt, HTTP-only cookies |
| Build tools | npm, Maven Wrapper |
| Deployment | Render Static Site, Render Web Service, Render Private MySQL Service |

## Local development

### Prerequisites

- Node.js 20 or later
- Java 21
- MySQL 8

### 1. Configure the backend

Create `ems-backend/src/main/resources/application-local.properties`. This file is ignored by Git.

```properties
DB_URL=jdbc:mysql://localhost:3306/hrms_demo?useSSL=false&serverTimezone=UTC
DB_USERNAME=your_mysql_user
DB_PASSWORD=your_mysql_password
JWT_SECRET=replace_with_a_long_random_secret
INITIAL_ADMIN_SETUP_SECRET=replace_with_a_one_time_setup_secret
FRONTEND_URL=http://localhost:3000
COOKIE_SECURE=false
COOKIE_SAME_SITE=Strict
```

Run the API from `ems-backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend starts at `http://localhost:8080`.

### 2. Configure and run the frontend

Create `ems-frontend/.env`:

```text
VITE_API_BASE_URL=http://localhost:8080
```

Run the frontend from `ems-frontend`:

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`.


## Validation

```powershell
# Frontend
cd ems-frontend
npm run build

# Backend
cd ..\ems-backend
.\mvnw.cmd test
```

