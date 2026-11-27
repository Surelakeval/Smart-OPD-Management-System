# Smart OPD — Hospital Outpatient Department Management System

A full-stack hospital outpatient department (OPD) management web application built with **Spring Boot 3**, **Angular**, and **MySQL 8+**.

---

## Tech Stack
- **Frontend:** Angular (Standalone Components, Lazy-Loaded Routes, Reactive Forms, HttpClient, RxJS), TypeScript, Bootstrap 5, Bootstrap Icons, Chart.js
- **Backend:** Java 21, Spring Boot 3.3.5, Spring Web, Spring Data JPA / Hibernate, Spring Validation, Maven
- **Database:** MySQL 8+ (with H2 in-memory database for unit tests)

---

## Prerequisites
- **Java:** JDK 17 or 21+
- **Maven:** 3.9+
- **Node.js & npm:** Node 22+ / npm 10+
- **MySQL:** MySQL Server 8.0+

---

## Folder Structure
```
e:\OPD\
├── backend\
│   ├── pom.xml
│   └── src\
│       ├── main\java\com\smartopd\
│       │   ├── config\       (WebConfig, SchedulingConfig, DataSeeder)
│       │   ├── controller\   (Patient, Doctor, Appointment, Consultation, Dashboard, Notification)
│       │   ├── dto\          (Request/Response DTOs)
│       │   ├── entity\       (Patient, Doctor, Appointment, Consultation, Notification)
│       │   ├── exception\    (GlobalExceptionHandler, Conflict/BadRequest/NotFound)
│       │   ├── mapper\       (Entity <-> DTO mappers)
│       │   ├── repository\   (Spring Data JPA repositories)
│       │   └── service\      (Service interfaces & @Transactional implementations)
│       └── test\java\com\smartopd\
└── frontend\
    ├── angular.json
    ├── package.json
    └── src\app\
        ├── core\             (API services, loading/toast services, HTTP error interceptor)
        ├── shared\           (Models, pagination, confirm-dialog, status-badge, toast-container)
        ├── layout\           (Collapsible sidebar, topbar, notification bell)
        └── features\         (dashboard, patients, doctors, appointments, doctor-panel, consultations, queue, reports)
```

---

## MySQL Setup

1. Log in to MySQL and create the database and user:
```sql
CREATE DATABASE IF NOT EXISTS smart_opd CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'smartopd_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON smart_opd.* TO 'smartopd_user'@'localhost';
FLUSH PRIVILEGES;
```

2. Configure environment variables (or update `backend/src/main/resources/application.properties` locally without committing secrets):
```properties
spring.datasource.url=jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:smart_opd}?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
spring.datasource.username=${DB_USER:root}
spring.datasource.password=${DB_PASSWORD:root}
spring.jpa.hibernate.ddl-auto=update

opd.slots.start-time=09:00
opd.slots.end-time=17:00
opd.slots.duration-minutes=15
```

---

## How to Run

### 1. Start the Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`. On first startup with an empty database, `DataSeeder` seeds 12 fictional patients, 5 doctors, 12 appointments, and sample completed consultations.

### 2. Start the Frontend
```bash
cd frontend
npm install
ng serve
```
Open `http://localhost:4200` in your browser.

### 3. Run Tests
```bash
# Backend tests (JUnit 5 + Mockito)
cd backend
mvn test

# Frontend tests (Vitest)
cd frontend
ng test --watch=false
```

---

## REST API Reference

| Domain | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| **Patients** | `POST` | `/api/patients` | Register a new patient (returns `201`) |
| | `GET` | `/api/patients?page=0&size=10` | Paginated patient list |
| | `GET` | `/api/patients/search?query=` | Search by name, phone, or patient code |
| | `GET/PUT/DELETE` | `/api/patients/{id}` | Get, update, or delete patient (`409` if has appointments) |
| | `GET` | `/api/patients/{id}/appointments` | Patient's appointment history |
| | `GET` | `/api/patients/{id}/consultations` | Patient's completed consultations |
| **Doctors** | `POST/GET` | `/api/doctors` | Create or list all doctors |
| | `GET` | `/api/doctors/available` | List available doctors |
| | `GET/PUT/DELETE` | `/api/doctors/{id}` | Get, update, or delete doctor |
| | `PATCH` | `/api/doctors/{id}/availability` | Toggle availability |
| | `GET` | `/api/doctors/{id}/slots?date=YYYY-MM-DD` | 15-min slot availability |
| **Appointments** | `POST` | `/api/appointments` | Book scheduled or walk-in appointment |
| | `GET` | `/api/appointments` | Filter by `date`, `doctorId`, `status`, `query` (paginated) |
| | `GET` | `/api/appointments/today` | Today's appointments |
| | `PATCH` | `/api/appointments/{id}/status` | Transition status (`BOOKED -> CHECKED_IN`, `CANCELLED`) |
| | `POST` | `/api/appointments/{id}/start-consultation` | Move `CHECKED_IN -> IN_PROGRESS` |
| **Queue** | `GET` | `/api/queue/doctor/{doctorId}/today` | Doctor's today queue |
| | `GET` | `/api/queue/now-serving` | Live queue (Now Serving + next tokens) |
| **Consultations** | `POST/GET` | `/api/consultations` | Submit consultation (sets `COMPLETED`) or list all |
| | `GET` | `/api/consultations/{id}` | Get consultation by ID |
| | `GET` | `/api/consultations/patient/{patientId}` | Patient consultation history |
| | `GET` | `/api/consultations/appointment/{appointmentId}` | Consultation by appointment |
| **Dashboard** | `GET` | `/api/dashboard/stats` | KPIs, status counts, doctor-wise stats, recent items |
| **Notifications** | `GET` | `/api/notifications` | List sent reminders |
| | `POST` | `/api/notifications/send-reminders` | Trigger reminders for tomorrow's `BOOKED` appointments |

---

## Sample `curl` Requests

```bash
# 1. Register a patient
curl -X POST http://localhost:8080/api/patients \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Mehta","gender":"MALE","age":29,"phone":"9876543210"}'

# 2. Check available slots for Doctor 1
curl "http://localhost:8080/api/doctors/1/slots?date=2026-11-28"

# 3. Book an appointment
curl -X POST http://localhost:8080/api/appointments \
  -H "Content-Type: application/json" \
  -d '{"patientId":1,"doctorId":1,"appointmentDate":"2026-11-28","appointmentTime":"10:00","reason":"Fever","walkIn":false}'

# 4. Trigger tomorrow's reminders
curl -X POST http://localhost:8080/api/notifications/send-reminders
```

---

## Demo Workflow
1. **Register Patient:** Go to **Patients** -> **Register Patient**, fill details, verify it appears in list and search by name, phone, or code.
2. **Book Appointment:** Go to **Appointments** -> **Book Appointment**, select patient, doctor, date, and a free slot. Try booking the same slot again to verify `409 Conflict` rejection.
3. **Check In:** In **Today's Appointments**, click **Check In** on the booked appointment.
4. **Doctor Panel & Consultation:** Open **Doctor Panel**, select the doctor, click **Start Consultation** (or **Call Next**). Verify submitting with `< 2` vitals is blocked. Enter 2+ vitals + symptoms + diagnosis + prescription and submit.
5. **History & Dashboard:** Verify the appointment is now `COMPLETED`, appears in the patient's consultation history, and dashboard KPIs/charts update.
6. **Live Queue & Reminders:** Open **Live Queue** to see the auto-refreshing token display. Click the bell icon -> **Send Tomorrow** to generate reminders without duplicates.

---

## Screenshots
- *Dashboard (KPIs & Charts)*
- *Patients & Patient Detail*
- *Appointments & Slot Picker*
- *Doctor Panel & Consultation Form*
- *Live Queue ("Now Serving")*
# Smart-OPD-Management-System
