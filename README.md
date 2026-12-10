# EventHub - Event Management and Registration Platform

EventHub is a full-stack web application that enables organizations to create, customize, publish and manage events. Visitors can discover published event pages and register without creating an account.

Developed as an individual hiring assignment for Addon Shareware Private Limited.

## Key Features

### Organization Management
- Organization registration, login and logout
- JWT-based authentication
- BCrypt password hashing
- Server-side organization data isolation

### Organizer Dashboard
- Total events, active events and registration statistics
- Upcoming and past event filtering
- Event search and status filters
- Recent participant registrations

### Event Management
- Create, edit and delete events
- Online and offline event configuration
- Event banner and logo uploads
- Publish and unpublish events
- Close and reopen registrations
- Unique shareable public event URLs

### Landing Page Builder
- Custom event heading and highlights
- Configurable content sections
- Add, remove and reorder sections
- About, Schedule, Speakers, Sponsors, Venue, FAQs and Contact
- Custom theme colors and fonts
- Section image uploads
- Landing page preview

### Dynamic Registration Form
- Short text and long text fields
- Email and phone fields
- Number and date fields
- Dropdown, radio and checkbox fields
- Required and optional field configuration
- Custom field options
- Client-side and server-side validation

### Ticket and Registration Management
- Multiple ticket categories
- Individual ticket capacity
- Overall event capacity
- Registration start and end dates
- Remaining seat tracking
- Unique registration confirmation ID
- Transactional registration processing

### Participant Management
- Event-specific participant listing
- Custom registration answers
- Search by name, email and phone
- Ticket category and date filters
- CSV export

### User Experience
- Responsive desktop, tablet and mobile layouts
- Collapsible mobile navigation
- Loading, empty and error states
- Custom confirmation dialogs
- Step-by-step event editor

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, CSS |
| Build Tool | Vite |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| Persistence | Spring Data JPA, Hibernate |
| Database | Oracle Database 21c XE |
| Build Management | Maven |
| Email Integration | Spring Boot Mail, SMTP |
| Version Control | Git and GitHub |
| Development Tools | Eclipse, VS Code, SQL Developer |

### Technology Choices

Spring Boot provides a structured REST API and transactional service layer.
React supports reusable UI components and dynamic event configuration.
Oracle supports relational data storage, indexing and transactional locking.
JSON CLOB columns provide flexibility for customizable event sections and registration fields.
JWT enables stateless authentication for protected organizer APIs.

## System Architecture

```mermaid
flowchart TD
    A[Organizer Browser] --> C[React Frontend]
    B[Public Visitor] --> C
    C --> D[Spring Boot REST API]
    D --> E[Spring Security and JWT]
    E --> F[Service Layer]
    F --> G[Spring Data JPA]
    G --> H[(Oracle XE Database)]
    F --> I[Optional SMTP Service]
```

## Project Structure

```text
EventHub/
|-- backend/
|   |-- src/
|   |   |-- main/
|   |       |-- java/com/eventhub/
|   |       |-- resources/
|   |-- pom.xml
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- style.css
|   |-- package.json
|-- docs/
|-- .env.example
|-- .gitignore
|-- start-backend.ps1
|-- start-frontend.ps1
|-- README.md
```

## Database Design

```mermaid
erDiagram
    EH_ORGANIZATIONS ||--o{ EH_EVENTS : owns
    EH_EVENTS ||--o{ EH_REGISTRATIONS : receives

    EH_ORGANIZATIONS {
        string id PK
        string email UK
        string name
        string password_hash
    }

    EH_EVENTS {
        string id PK
        string owner_id
        string slug UK
        string name
        date event_date
        boolean published
        boolean closed
        clob configuration
    }

    EH_REGISTRATIONS {
        string id PK
        string event_id
        string ticket_id
        string name
        string email
        string phone
        clob answers
        timestamp registered_at
    }
```

The diagram represents the conceptual database model.

Organization-to-event and event-to-registration relationships are maintained through logical identifiers and application-level checks. Database foreign key constraints are not currently implemented.

Ticket categories, landing sections and custom form definitions are stored in event configuration JSON. Participant custom answers are stored as JSON.

Registration processing uses transactional event-row locking to protect capacity checks against concurrent registration requests.

## Local Setup

### Prerequisites

- Java 21
- Maven 3.9 or later
- Node.js 24 LTS recommended
- npm
- Oracle Database 21c XE
- Git

The application was also built locally using Node.js 26.

### 1. Clone the Repository

```bash
git clone https://github.com/unnativ87/EventHub.git
cd EventHub
```

### 2. Configure Oracle Database

Ensure Oracle XE is running and the XEPDB1 pluggable database is available.

Default local connection:

| Property | Value |
|---|---|
| Host | localhost |
| Port | 1521 |
| Service | XEPDB1 |
| Application Schema | EVENTHUB |

Connect as an authorized database administrator to XEPDB1 and create the application schema.

```sql
CREATE USER EVENTHUB IDENTIFIED BY "ReplaceWithStrongPassword";
GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE,
      CREATE VIEW, CREATE TRIGGER TO EVENTHUB;
ALTER USER EVENTHUB QUOTA 500M ON USERS;
```

Replace the example password with a strong local password.
Do not execute the schema creation commands if the user already exists.

See docs/database.sql for fresh database setup guidance.
Hibernate creates or updates the application tables during startup.

### 3. Start the Backend

From the project root in Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-backend.ps1
```

Enter the Oracle application schema password when prompted.

Alternatively, configure the backend manually:

```powershell
cd backend

$env:DB_URL = "jdbc:oracle:thin:@//localhost:1521/XEPDB1"
$env:DB_USERNAME = "EVENTHUB"

$password = Read-Host "Oracle password" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential("", $password)).Password

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()

$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$env:MAIL_ENABLED = "false"

mvn spring-boot:run
```

Backend URL: http://localhost:8080

A newly generated JWT secret invalidates tokens issued using an older secret. Log in again after restarting with a different secret.

### 4. Start the Frontend

Open another terminal from the project root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Frontend URL: http://localhost:5173

### 5. Production Frontend Build

```powershell
cd frontend
npm.cmd run build
```

The production frontend build is generated in frontend/dist.

## Environment Variables

See .env.example for the configuration reference.

| Variable | Purpose |
|---|---|
| DB_URL | Oracle JDBC connection URL |
| DB_USERNAME | Application database username |
| DB_PASSWORD | Application database password |
| JWT_SECRET | Base64-encoded JWT signing secret |
| MAIL_ENABLED | Enable SMTP confirmation emails |
| MAIL_HOST | SMTP server hostname |
| MAIL_PORT | SMTP server port |
| MAIL_USERNAME | SMTP account username |
| MAIL_PASSWORD | SMTP account password |

The environment example is a configuration reference and is not automatically loaded.

Never commit real database credentials, JWT secrets or SMTP passwords.

## Demo Account

The application does not contain a hardcoded or pre-seeded account.

Reviewers can create a fresh organization using the signup page.

Suggested disposable demo credentials for local evaluation:

- Organization: EventHub Demo
- Email: demo@eventhub.example
- Phone: 9876543210
- Password: DemoEvent@2026

Create this account through signup before attempting login.
These are example local testing credentials, not production credentials.

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| GET | /api/events | Organizer |
| POST | /api/events | Organizer |
| PUT | /api/events/{id} | Event owner |
| POST | /api/events/{id}/{action} | Event owner |
| GET | /api/events/{id}/participants | Event owner |
| GET | /api/public/{slug} | Public |
| POST | /api/public/{slug}/register | Public |

Supported event actions include publish, unpublish, close, reopen and delete.

Protected requests require a Bearer JWT.

## Testing and Verification

The following functionality was manually verified in the local development environment:

| Test Scenario | Result |
|---|---|
| Organization signup, login and logout | Passed |
| Unauthorized request without JWT | Passed - HTTP 401 |
| Invalid JWT | Passed - HTTP 401 |
| Valid JWT | Passed - HTTP 200 |
| Cross-organization participant access | Passed - HTTP 404 |
| Organization event isolation | Passed |
| Event creation and editing | Passed |
| Landing page customization | Passed |
| Dynamic registration fields | Passed |
| Multiple ticket categories | Main flow passed |
| Event publishing and unpublishing | Passed |
| Public registration without login | Passed |
| Invalid email and phone validation | Passed |
| Dashboard registration updates | Passed |
| Existing registration preservation | Passed |
| Participant search and filters | Passed |
| CSV export | Passed |
| Close and reopen registration UI | Passed |
| Mobile and tablet browser emulation | Passed |
| Oracle database connectivity | Verified |
| Frontend production build | Passed |

A final manual regression checklist covering ten core application flows was completed successfully.

Sold-out enforcement and registration expiry validation are implemented in the backend but were not independently verified through dedicated runtime tests.

Automated unit and integration tests are not included in this submission.

## Email Confirmation

SMTP-based confirmation email integration is implemented in the backend.

To enable it, configure MAIL_ENABLED=true and valid SMTP connection settings before starting the backend.

SMTP authentication and STARTTLS are assumed.

Actual email delivery was not configured or verified in the submitted local environment. The application still displays a registration confirmation ID after successful registration.

An email delivery failure does not roll back a successful registration. Automatic email retries are not implemented.

## Assumptions and Design Decisions

- Events and registrations are free; payment processing is outside scope.
- Participants can register without creating an account.
- Name, email and phone are mandatory registration fields.
- Registration dates are inclusive and evaluated in Asia/Kolkata.
- Participant date filtering uses UTC.
- Closing registration keeps the published event page accessible.
- Unpublishing makes the event unavailable to public visitors.
- Uploaded images are limited to 1 MB per image and stored as data URLs.
- The application provides one customizable landing page layout.
- Draft preview does not create registrations.

## Known Limitations and Future Improvements

- SMTP email delivery requires external configuration and verification.
- Automated unit and integration tests are not included.
- Database migrations and foreign key constraints are not implemented.
- Admin panel, QR tickets and drag-and-drop editing are not included.
- No payment gateway or multiple landing page templates.
- No production deployment is provided.
- Rate limiting and email verification are not implemented.
- JWT logout removes the client token but does not revoke it server-side.
- Hibernate schema updates are intended for local development.
- Production deployment requires additional security and configuration hardening.

The submission prioritizes a working and manually tested end-to-end event management workflow.

## Demo Workflow

1. Register or log in as an organization.
2. Open the organizer dashboard.
3. Create an event.
4. Customize the landing page.
5. Configure dynamic registration fields.
6. Add ticket categories and registration dates.
7. Preview, save and publish the event.
8. Open the public URL in an incognito browser.
9. Complete a participant registration.
10. Review dashboard statistics and participant details.
11. Search, filter and export participants as CSV.

## Development History

The repository contains incremental commits covering initial implementation,
frontend refactoring, UI improvements, database indexing, transactional locking,
validation, confirmation dialogs and responsive layout improvements.

AI-assisted development was used during implementation and debugging.
The application was configured and manually tested in the local environment.

## Repository

https://github.com/unnativ87/EventHub

