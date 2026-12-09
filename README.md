# EventHub
Event management and free registration platform. Java 21, Spring Boot, Spring Security JWT, Oracle XE and React/Vite. Oracle fits the relational organizer/event/registration model and the existing local environment; JSON CLOBs keep configurable landing sections and custom form answers flexible.

## Windows setup
Install Java 21, Maven 3.9, Node 24 LTS (26 may work), Oracle XE 21c and Git. Create EVENTHUB in XEPDB1 with CREATE SESSION, CREATE TABLE, CREATE SEQUENCE and quota on USERS. See docs/database.sql for a fresh schema only. Set a strong database password. Extract files into D:\EventHub. Run `powershell -ExecutionPolicy Bypass -File .\start-backend.ps1` and enter the database password. In a second terminal run `powershell -ExecutionPolicy Bypass -File .\start-frontend.ps1`. Open http://localhost:5173. Eclipse: File > Import > Maven > Existing Maven Projects > D:\EventHub\backend. VS Code: open frontend. Scripts generate a session JWT key; restarting backend invalidates old tokens unless JWT_SECRET is supplied. Environment example is documentation, not automatically loaded. Hibernate creates tables on first startup.

## Demo account
No default account or hardcoded password. Create an organization through signup; before submission record a dedicated disposable demo account email/password in this section (not your Oracle credentials).

## Data model
Organization (eh_organizations, id, unique email, password hash, profile) 1:N Event (eh_events, id, owner_id, unique slug, date, published/closed, configuration CLOB) 1:N Registration (eh_registrations, id, event_id, ticket_id, participant contact, answers CLOB, registered_at). Relationships are logical IDs checked by application code, not database foreign keys. Ticket categories and form fields have stable IDs inside event configuration. Registration transaction locks the event row before checking both capacities and inserting. Organizer access is checked server-side against JWT subject.

## Features implemented in source
Signup/login/logout, dashboard, event editing, configurable landing sections and theme, preview, image upload as data URLs (1 MB per image), dynamic fields, ticket categories, publishing, registration and capacity/date checks, confirmation ID, optional SMTP, participant search/filter/CSV and deletion. CSV includes JSON answers. Registration dates are inclusive in Asia/Kolkata; participant date filter uses UTC. Name/email/phone always required. Single layout. Draft preview does not register. Closing and unpublishing are separate actions.

## Email
Set MAIL_ENABLED=true, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD in the backend terminal before running. SMTP with STARTTLS and authentication assumed. Email failure does not roll back registration; UI still shows confirmation ID. No automatic retries.

## Limitations and verification
Source is generated for this assignment, not copied from an existing GitHub project. Oracle runtime, Maven compilation, frontend production build and end-to-end tests must be verified locally before submission. No admin panel, QR ticket, drag/drop, payment, or deployment. No database migrations or foreign keys yet; Hibernate update is for local development. No rate limiting or email verification. JWT stored in sessionStorage; logout removes client token, not server revocation. Images stored in configuration CLOB; use only trusted local images. No automated integration tests included. Do not expose this development configuration publicly without hardening. Review and understand all code before interview.

## Demo checklist
Create organization, create event, edit landing and form, add tickets, save, publish, open public link, register, view participants, export CSV. Test second organization isolation, invalid inputs, sold-out and closed registration. Record 3–5 minute demo. Commit actual work regularly; do not fabricate history. Submit GitHub URL and optional deployment.
