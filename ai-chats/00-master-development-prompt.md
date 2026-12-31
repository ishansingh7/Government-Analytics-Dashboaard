# MASTER DEVELOPMENT PROMPT

> Supplied separately as project context. The dated chats retain their original order.

## 1. Project Name

**GovVision — Intelligent Government Transparency, Budget Monitoring and Citizen Grievance Management Platform**

## 2. Project Overview

Act as a senior full-stack software engineer, system architect, UI/UX designer, database engineer, cybersecurity engineer, and DevOps engineer.

Build a complete, scalable, secure, production-ready e-governance web application called GovVision.

The application should bridge the gap between citizens, government ministries, and the central government by providing a centralized platform for:

- Citizen grievance registration and tracking.
- Government transparency and accountability.
- Government budget allocation and expenditure monitoring.
- Government development project management.
- Ministry performance evaluation.
- Real-time government analytics.
- Citizen engagement and feedback.
- Centralized government administration.

Do not build only a static frontend or prototype. Implement a fully functional application with frontend, backend, database integration, authentication, authorization, API endpoints, real-time updates, validation, error handling, testing, and deployment configurations.

All buttons, forms, filters, charts, navigation links, and administrative functionalities must work with actual backend APIs.

---

## 3. Technology Stack

### Frontend

- React.js with Vite
- JavaScript ES6+
- Tailwind CSS
- Shadcn UI
- Lucide React icons
- Framer Motion
- React Router DOM
- Redux Toolkit for global client state
- TanStack Query for server state and API caching
- Axios
- Recharts or Apache ECharts
- React Hook Form
- Zod validation
- Leaflet.js for geographical maps
- Socket.IO Client

### Backend

- Node.js
- Express.js
- REST API architecture
- Socket.IO
- JWT authentication
- bcrypt password hashing
- Zod or Joi validation
- Multer for file uploads
- BullMQ for background jobs
- Nodemailer for email notifications
- Winston for logging
- Swagger/OpenAPI for API documentation

### Database and Storage

- MongoDB Atlas
- Mongoose ODM
- Redis for caching, rate limiting, and background jobs
- AWS S3 or MinIO for images, videos, and document storage

### DevOps and Cloud

- Docker
- Docker Compose
- Nginx reverse proxy
- GitHub Actions CI/CD
- AWS deployment-ready configuration
- Environment-based configuration
- Prometheus and Grafana monitoring
- Automated database backup configuration

Use a modular monolith architecture initially. Keep the modules independently organized so that they can be migrated to microservices in the future if necessary.

---

## 4. User Roles and Access Control

Implement secure Role-Based Access Control (RBAC).

The application must support the following roles:

1. Citizen
2. Ministry Administrator
3. Department Officer
4. Finance Officer
5. Central Government Super Admin
6. Government Auditor

Every protected API must verify authentication, permissions, resource ownership, and ministry-level access.

Never rely exclusively on frontend authorization.

### Citizen

- Register and manage personal profiles.
- Submit grievances.
- Upload supporting evidence.
- Track personal complaints.
- View public government data.
- Submit feedback and ratings.
- Appeal incorrectly rejected or resolved complaints.

### Ministry Administrator

- Manage ministry departments.
- Review and verify complaints.
- Assign complaints to officers.
- Manage ministry projects.
- Submit budget requests.
- Record expenditure.
- Publish public reports.
- Monitor ministry performance.

### Department Officer

- View assigned complaints.
- Investigate complaints.
- Update complaint progress.
- Upload resolution evidence.
- Submit resolution reports.

### Finance Officer

- Manage financial records.
- Record project expenditures.
- Submit budget requests.
- Upload invoices and financial documents.
- Generate financial reports.

### Central Government Super Admin

- Manage all ministries.
- Create ministry administrator accounts.
- Allocate government budgets.
- Approve or reject budget requests.
- Monitor all government projects.
- Monitor ministry performance.
- Manage platform-wide settings.
- Access government-wide reports and audit records.

### Government Auditor

- Review financial records.
- Review budget transactions.
- Inspect audit logs.
- Review project progress and supporting evidence.
- Flag suspicious activities.
- Generate independent audit reports.

---

## 5. Authentication and Authorization

Implement a complete authentication system.

Features:

- Citizen registration.
- Secure login and logout.
- Email verification using OTP or verification links.
- Forgot password.
- Reset password.
- Access tokens and refresh tokens.
- Refresh token rotation.
- Secure HTTP-only cookies.
- Session management.
- Account suspension and activation.
- Optional two-factor authentication.
- Login activity history.
- Role-based redirection.
- Protected frontend routes.
- Backend authorization middleware.

Citizens can register independently.

Government administrator, officer, finance officer, and auditor accounts must be created by authorized administrators.

Do not allow users to select privileged roles during public registration.

---

## 6. Public Landing Page

Create a premium, modern government portal landing page.

Include:

- Government logo and application branding.
- Navigation bar.
- Hero section with a strong governance-related headline.
- Register Complaint button.
- Track Complaint button.
- Explore Government Dashboard button.
- Government statistics.
- Ministry directory.
- Top-performing ministries.
- Government development initiatives.
- Recently completed public projects.
- Public announcements.
- Frequently asked questions.
- Contact and support information.
- Professional footer.

Suggested headline:

"Transparent Governance. Empowered Citizens. Accountable Government."

The landing page should look like a professionally designed modern government technology platform, not a generic template.

---

## 7. Citizen Dashboard

Create a personalized citizen dashboard.

Display:

- Total submitted complaints.
- Pending complaints.
- Verified complaints.
- Complaints in progress.
- Resolved complaints.
- Rejected complaints.
- Recent complaint activity.
- Notifications.
- Complaint resolution timeline.
- Relevant government announcements.
- Ministry performance overview.

Include a collapsible sidebar with:

- Dashboard
- Register Complaint
- My Complaints
- Track Complaint
- Government Ministries
- Government Projects
- Budget Transparency
- Ministry Rankings
- Notifications
- Profile
- Settings
- Logout

---

## 8. Citizen Grievance Registration System

Build a multi-step complaint registration form.

### Step 1: Select Government Ministry

Display active ministries dynamically from the database.

Example ministries:

- Ministry of Health
- Ministry of Education
- Ministry of Finance
- Ministry of Infrastructure
- Ministry of Agriculture
- Ministry of Environment
- Ministry of Information Technology
- Ministry of Transportation
- Ministry of Energy
- Ministry of Home Affairs
- Ministry of Tourism
- Ministry of Labour

Ministries must not be permanently hardcoded. The super admin should be able to create new ministries dynamically.

### Step 2: Complaint Information

Collect:

- Complaint title.
- Detailed description.
- Ministry.
- Department.
- Complaint category.
- Complaint severity.
- Incident date.
- Location.
- Province or state.
- District.
- Municipality.
- Address.
- Optional geographical coordinates.

### Step 3: Evidence Upload

Allow citizens to upload:

- Images.
- Videos.
- PDF documents.
- Supporting documents.

Implement:

- Drag-and-drop upload.
- Image preview.
- Upload progress.
- File removal.
- File size restrictions.
- File type validation.
- Secure private storage.
- Authorized access through signed URLs.
- Malware scanning integration or quarantine workflow.

### Step 4: Review and Submit

Display all entered information before submission.

Generate a unique complaint tracking number.

Example:

GOV-2026-HLT-000125

The complaint ID must be generated securely on the backend and protected against duplicate creation.

### Complaint Severity Levels

- Low
- Medium
- High
- Critical

Allow citizens to suggest severity, but authorized ministry officers must verify the actual priority.

Clearly inform users that the platform is not a substitute for emergency services.

---

## 9. Complaint Tracking System

Implement the following complaint lifecycle:

Submitted → Under Review → Verified → Assigned → In Progress → Resolved → Closed

Alternative statuses:

- Rejected
- Reopened
- Escalated
- Awaiting Citizen Response

Every status update must record:

- Previous status.
- New status.
- Date and time.
- Responsible officer.
- Update description.
- Supporting evidence.
- Reason for status change.

Display a vertical interactive complaint timeline.

Citizens must be able to:

- Track complaints using their account.
- View current status.
- View assigned ministry and department.
- View authorized progress updates.
- View estimated resolution dates.
- Receive notifications.
- Provide feedback.
- Request reopening or appeal a resolution.

Public tracking by complaint ID must not expose personal information or private evidence. Require additional verification for sensitive complaint details.

Implement configurable complaint resolution deadlines and escalation rules.

Automatically flag overdue complaints.

---

## 10. Ministry Administration Dashboard

Create a dedicated dashboard for every ministry.

Display:

- Total complaints received.
- Pending complaints.
- Verified complaints.
- Resolved complaints.
- Overdue complaints.
- Average resolution time.
- Citizen satisfaction score.
- Allocated budget.
- Total expenditure.
- Remaining budget.
- Active projects.
- Completed projects.
- Delayed projects.
- Ministry performance score.

Include sidebar navigation:

- Dashboard
- Complaint Management
- Department Management
- Officer Management
- Project Management
- Working Plans
- Budget Management
- Expenditure Management
- Analytics
- Reports
- Announcements
- Notifications
- Settings

### Complaint Management

Allow ministry administrators to:

- Search and filter complaints.
- Verify complaint information.
- Review evidence.
- Reject invalid complaints with mandatory reasons.
- Assign complaints to departments and officers.
- Modify verified severity levels.
- Update complaint status.
- Escalate critical complaints.
- Request additional information.
- Upload resolution evidence.
- Generate complaint reports.

A ministry administrator must not access private complaints belonging to another ministry without explicit authorized transfer or permission.

---

## 11. Government Project Management

Allow ministries to create and manage government development projects.

Project information must include:

- Project name.
- Project description.
- Project category.
- Ministry.
- Responsible department.
- Project manager.
- Contractor details, where applicable.
- Project location.
- Start date.
- Expected completion date.
- Approved budget.
- Actual expenditure.
- Project completion percentage.
- Project milestones.
- Project objectives.
- Expected public benefits.
- Supporting documents.
- Project images.
- Project status.

Project statuses:

- Proposed
- Awaiting Approval
- Approved
- Planning
- In Progress
- Delayed
- Completed
- Suspended
- Cancelled

Implement:

- Milestone management.
- Project progress tracking.
- Gantt-style project timeline.
- Progress update history.
- Budget utilization tracking.
- Project deadline monitoring.
- Project delay alerts.
- Before-and-after project images.
- Geographical project visualization.
- Public project detail pages.

Calculate project progress from weighted milestones where possible.

Any manual progress adjustment must include a reason and audit record.

---

## 12. Government Working Plans

Create a working plan management module.

Ministries should be able to publish:

- Annual development plans.
- Monthly working plans.
- Quarterly targets.
- Strategic objectives.
- Planned government initiatives.
- Expected project outcomes.
- Budget requirements.
- Performance indicators.
- Implementation schedules.

Citizens should be able to view published plans and compare planned targets with actual achievements.

Support downloadable PDF reports.

---

## 13. Government Budget Management System

Build a comprehensive government financial management module.

### Central Government Budget Allocation

The super admin must be able to:

- Create fiscal years.
- Define the total national budget.
- Allocate budgets to ministries.
- Approve ministry budget requests.
- Reject budget requests with reasons.
- Transfer approved budgets between ministries.
- Allocate additional emergency budgets.
- Monitor remaining government funds.
- Review allocation history.
- Generate financial reports.

### Ministry Budget Management

Ministries must be able to:

- View approved budgets.
- Request additional budgets.
- Allocate funds to approved projects.
- Record project expenditure.
- Upload invoices and supporting documents.
- View remaining funds.
- Monitor expenditure categories.
- Submit financial reports.

### Budget Categories

- Infrastructure
- Salaries
- Healthcare
- Education
- Technology
- Administration
- Public Welfare
- Research and Development
- Emergency Funds
- Other configurable categories

### Financial Rules

Implement the following calculations:

Remaining Budget = Approved Budget − Actual Expenditure

Budget Utilization Percentage = Actual Expenditure / Approved Budget × 100

Budget Variance = Planned Expenditure − Actual Expenditure

Handle zero-budget cases safely.

Track:

- Total national budget.
- Total ministry allocations.
- Unallocated government budget.
- Ministry committed funds.
- Actual expenditure.
- Remaining available funds.
- Pending budget requests.

Use precise decimal or integer minor-unit monetary storage. Do not use floating-point arithmetic for financial transactions.

Prevent unauthorized overspending and duplicate financial transactions.

Use database transactions and idempotency keys for critical financial operations.

Financial transactions must not be silently edited or deleted. Corrections should use auditable adjustment or reversal records.

Require approval workflows for sensitive financial operations.

---

## 14. Public Government Transparency Dashboard

Build a highly attractive public analytics dashboard that citizens can access without logging in.

Display:

- Total national budget.
- Total allocated budget.
- Total government expenditure.
- Remaining government funds.
- Total active ministries.
- Total government projects.
- Completed projects.
- Delayed projects.
- Total citizen complaints.
- Complaint resolution rate.
- Average complaint resolution time.
- Citizen satisfaction score.
- Top-performing ministries.

### Required Data Visualizations

Implement:

- Bar charts for ministry budget comparisons.
- Donut charts for budget distribution.
- Area charts for expenditure trends.
- Line charts for monthly complaint trends.
- Stacked bar charts for complaint statuses.
- Radar charts for ministry performance.
- Interactive geographical heatmaps.
- Project completion progress bars.
- Financial comparison charts.
- Fiscal year comparisons.
- Ministry performance leaderboards.

Add interactive filters for:

- Fiscal year.
- Ministry.
- Department.
- Date range.
- Province or state.
- District.
- Project category.
- Complaint category.
- Project status.

Charts must use real aggregated backend data rather than hardcoded values.

Include loading states, empty states, error states, tooltips, legends, and accessible chart descriptions.

Public dashboards must only expose approved public data and aggregated statistics.

---

## 15. Ministry Performance Ranking System

Develop a transparent and configurable ministry performance scoring system.

Suggested initial scoring weights:

- Complaint resolution rate: 30%
- Project completion performance: 25%
- Budget management efficiency: 20%
- Citizen satisfaction: 15%
- Timeliness and transparency: 10%

Total weight: 100%.

Calculate:

Performance Score = Weighted sum of normalized performance indicators.

Do not assume that spending the entire budget indicates good performance.

Evaluate budget efficiency using approved targets, project outcomes, financial compliance, and budget variance.

Handle ministries with insufficient data separately.

Display:

- Ministry rank.
- Ministry logo.
- Overall performance score.
- Complaint resolution rate.
- Project completion rate.
- Budget efficiency score.
- Citizen satisfaction score.
- Previous ranking.
- Ranking movement.
- Performance trends.
- Last updated timestamp.

Publish the scoring methodology so citizens can understand how ministries are ranked.

Allow authorized super admins to configure scoring weights, with version history and audit records.

---

## 16. Central Government Super Admin Dashboard

Build the most comprehensive dashboard for the central government.

### Main Dashboard

Display:

- Total national budget.
- Total allocated funds.
- Total expenditure.
- Remaining national funds.
- Total registered ministries.
- Total government departments.
- Total government officers.
- Total registered citizens.
- Total complaints.
- Critical complaints.
- Overdue complaints.
- Active government projects.
- Completed government projects.
- Delayed government projects.
- Top-performing ministries.
- Underperforming ministries.
- Pending budget requests.
- Financial and operational alerts.

### Sidebar Navigation

- Overview
- Ministry Management
- Department Management
- User Management
- National Budget
- Budget Allocation
- Budget Requests
- Government Projects
- Working Plans
- Citizen Complaints
- Ministry Rankings
- Government Analytics
- Audit Logs
- Reports
- Announcements
- Notifications
- System Settings

### Ministry Management

Allow super admins to:

- Add new ministries.
- Upload ministry logos.
- Add ministry descriptions.
- Define ministry responsibilities.
- Assign ministry administrators.
- Create ministry departments.
- Activate or deactivate ministries.
- Allocate ministry budgets.
- View ministry performance history.

When a new ministry is created, it should automatically become available in the citizen complaint form, ministry directory, and applicable dashboards.

---

## 17. Real-Time Notification System

Use Socket.IO for authorized real-time updates.

Notify users about:

- Complaint submission.
- Complaint verification.
- Complaint assignment.
- Complaint status changes.
- Complaint resolution.
- Reopened complaints.
- Budget allocation.
- Budget request approval.
- Budget request rejection.
- Project progress updates.
- Project delays.
- Government announcements.

Implement:

- In-app notifications.
- Email notifications.
- Unread notification counts.
- Mark as read.
- Mark all as read.
- Notification preferences.
- Notification history.

Use Redis and BullMQ for asynchronous email delivery and background processing.

Implement retries with exponential backoff.

Do not broadcast private information to unauthorized socket connections.

---

## 18. Geographic Information System

Use Leaflet.js with an appropriate map provider.

Display:

- Complaint density by region.
- Government project locations.
- Regional budget distribution.
- Regional project completion rates.
- Regional complaint resolution performance.

Implement:

- Interactive map markers.
- Marker clustering.
- Heatmaps.
- Region-based filtering.
- Map tooltips.
- Project detail popups.

Do not publicly expose precise citizen complaint locations when they could identify individuals.

Aggregate or anonymize sensitive location data.

---

## 19. AI-Assisted Features

Implement optional AI-assisted capabilities using a configurable provider interface.

Features:

- Automatic complaint categorization.
- Suggested ministry assignment.
- Complaint description summarization.
- Suggested severity classification.
- Duplicate complaint detection.
- Multilingual complaint assistance.
- Financial anomaly flagging.
- Government performance insights.
- Project delay risk prediction.

AI-generated results must be clearly labeled as suggestions.

Government officers must retain authority over complaint verification, severity decisions, rejection, financial approval, and final resolution.

Do not send sensitive citizen information to external AI services without appropriate authorization and privacy safeguards.

The core application must remain fully functional without an AI API key.

---

## 20. Database Design

Create properly structured Mongoose schemas for:

- User
- Role
- Permission
- Ministry
- Department
- Officer
- Complaint
- ComplaintAttachment
- ComplaintStatusHistory
- ComplaintAssignment
- ComplaintFeedback
- ComplaintAppeal
- FiscalYear
- NationalBudget
- BudgetAllocation
- BudgetRequest
- BudgetTransaction
- Expenditure
- Project
- ProjectMilestone
- ProjectProgress
- WorkingPlan
- PerformanceMetric
- PerformanceRanking
- Notification
- Announcement
- AuditLog
- RefreshToken
- SystemSetting

Implement:

- ObjectId references.
- Unique indexes.
- Compound indexes.
- Text search indexes where appropriate.
- Geospatial indexes.
- Pagination.
- Data validation.
- Created and updated timestamps.
- Soft deletion where appropriate.
- Immutable financial and audit records.
- Database transaction support.

Create an ER diagram and document the database relationships.

---

## 21. REST API Architecture

Use versioned APIs.

Base URL:

/api/v1

### Authentication

- POST /auth/register
- POST /auth/login
- POST /auth/logout
- POST /auth/refresh
- POST /auth/verify-email
- POST /auth/forgot-password
- POST /auth/reset-password
- GET /auth/me

### Ministries

- GET /ministries
- GET /ministries/:id
- POST /ministries
- PATCH /ministries/:id
- PATCH /ministries/:id/status
- GET /ministries/:id/performance
- GET /ministries/:id/projects

### Complaints

- POST /complaints
- GET /complaints
- GET /complaints/my
- GET /complaints/:id
- POST /complaints/track
- PATCH /complaints/:id/status
- POST /complaints/:id/assign
- POST /complaints/:id/verify
- POST /complaints/:id/feedback
- POST /complaints/:id/appeal
- POST /complaints/:id/attachments

### Budgets

- GET /budgets
- POST /budgets/fiscal-years
- POST /budgets/allocate
- POST /budgets/request
- PATCH /budgets/requests/:id/approve
- PATCH /budgets/requests/:id/reject
- POST /budgets/transactions
- GET /budgets/ministry/:id
- GET /budgets/transactions

### Projects

- GET /projects
- POST /projects
- GET /projects/:id
- PATCH /projects/:id
- POST /projects/:id/milestones
- POST /projects/:id/progress
- PATCH /projects/:id/status

### Analytics

- GET /analytics/government
- GET /analytics/ministries
- GET /analytics/complaints
- GET /analytics/budgets
- GET /analytics/projects
- GET /analytics/rankings
- GET /analytics/geographical

### Notifications

- GET /notifications
- PATCH /notifications/:id/read
- PATCH /notifications/read-all

### Audit Logs

- GET /audit-logs
- GET /audit-logs/:id

Add any additional endpoints required for complete functionality.

Use consistent API response formats, proper HTTP status codes, centralized error handling, request validation, pagination, sorting, filtering, and Swagger documentation.

---

## 22. Frontend UI/UX Design Requirements

The application must have a premium, professional, visually attractive interface.

### Design Style

Use a modern government SaaS dashboard design inspired by professional enterprise analytics platforms.

### Color Palette

- Primary: Deep Navy Blue — #0F172A
- Secondary: Royal Blue — #2563EB
- Accent: Cyan — #06B6D4
- Success: Emerald Green — #10B981
- Warning: Amber — #F59E0B
- Danger: Red — #EF4444
- Light Background: #F8FAFC
- Dark Background: #020617

### Typography

Use Inter or a similar modern sans-serif font.

### UI Components

- Collapsible sidebar.
- Sticky navigation bar.
- Breadcrumb navigation.
- Global search.
- Notification dropdown.
- User profile dropdown.
- Animated statistics cards.
- Interactive charts.
- Responsive data tables.
- Status badges.
- Progress indicators.
- Modal dialogs.
- Toast notifications.
- Skeleton loaders.
- Confirmation dialogs.
- Multi-step forms.
- Date range selectors.
- Advanced filters.
- File upload components.
- Accessible dropdown menus.
- Light and dark themes.

### Animations

Use Framer Motion for:

- Smooth page transitions.
- Sidebar animations.
- Dashboard card entrance animations.
- Chart transitions.
- Modal transitions.
- Hover interactions.

Respect reduced-motion accessibility preferences.

Avoid excessive animations and unnecessary gradients.

Ensure consistent spacing, typography, colors, border radii, and visual hierarchy.

Support mobile, tablet, laptop, and large desktop screens.

Follow WCAG 2.2 AA accessibility principles.

---

## 23. Security Requirements

Implement production-oriented security controls.

- JWT authentication.
- Secure password hashing.
- Role-based access control.
- Resource ownership verification.
- Helmet security headers.
- Restricted CORS configuration.
- CSRF protection where applicable.
- XSS prevention.
- NoSQL injection prevention.
- Input validation.
- API rate limiting.
- Brute-force protection.
- Secure file upload validation.
- File access authorization.
- Sensitive data encryption.
- HTTPS-ready configuration.
- Secure session management.
- Refresh token rotation.
- Audit logging.
- Account lockout policies.
- Secure environment variables.
- Financial approval workflows.
- Prevention of unauthorized cross-ministry access.

Never expose passwords, tokens, private citizen data, confidential financial documents, or API secrets.

Never hardcode production credentials.

Use separate public and private response schemas.

Implement privacy-aware data retention and deletion policies.

---

## 24. Performance and Scalability

Design the application to support large numbers of citizens, ministries, complaints, and government projects.

Implement:

- Redis caching for frequently accessed public analytics.
- Cache invalidation after relevant updates.
- MongoDB aggregation pipelines.
- Database indexing.
- Server-side pagination.
- Lazy loading.
- React code splitting.
- Debounced search.
- Image optimization.
- Background job processing.
- Connection pooling.
- HTTP compression.
- Nginx load-balancing-ready configuration.
- Horizontal scaling readiness.
- Socket.IO Redis adapter for multi-instance deployments.
- Request timeouts.
- Graceful shutdown.
- Health and readiness endpoints.
- Structured logging.

Use exponential backoff with jitter for appropriate retryable operations.

Do not automatically retry financial writes without idempotency protection.

---

## 25. Reporting and Export System

Allow authorized users to generate and download:

- Government budget reports.
- Ministry expenditure reports.
- Complaint resolution reports.
- Project progress reports.
- Annual performance reports.
- Ministry ranking reports.
- Financial audit reports.

Support:

- PDF
- CSV
- Excel

Include report generation date, applied filters, fiscal year, and relevant government branding.

Use background jobs for large report generation.

---

## 26. Multilingual Support

Implement internationalization using react-i18next.

Initially support:

- English
- Nepali
- Hindi

Make it easy to add additional languages.

Support configurable currency, timezone, fiscal year, and administrative regions.

Do not hardcode the application to a particular country's government structure.

---

## 27. Project Folder Structure

Create a clean monorepo structure:

govvision/
- client/
  - public/
  - src/
    - assets/
    - components/
    - layouts/
    - pages/
      - public/
      - citizen/
      - ministry/
      - officer/
      - finance/
      - admin/
      - auditor/
    - features/
    - hooks/
    - services/
    - store/
    - routes/
    - context/
    - utils/
    - validations/
    - i18n/
    - App.jsx
    - main.jsx
- server/
  - src/
    - config/
    - controllers/
    - models/
    - routes/
    - middleware/
    - services/
    - repositories/
    - validators/
    - jobs/
    - queues/
    - sockets/
    - utils/
    - constants/
    - app.js
    - server.js
  - tests/
  - scripts/
- infrastructure/
  - nginx/
  - monitoring/
  - docker/
- docs/
- .github/workflows/
- docker-compose.yml
- .env.example
- README.md

Follow separation of concerns, reusable components, modular architecture, and clean coding principles.

---

## 28. Testing Requirements

Implement:

- Backend unit testing using Jest.
- API integration testing using Supertest.
- Frontend testing using Vitest and React Testing Library.
- End-to-end testing using Playwright.
- Authentication tests.
- Authorization tests.
- Complaint lifecycle tests.
- Budget allocation tests.
- Financial transaction concurrency tests.
- Project management tests.
- File upload tests.
- Cross-ministry data isolation tests.
- Public data privacy tests.
- Responsive layout tests.

Test both successful and unsuccessful operations.

Do not claim that a feature works unless its implementation has been verified.

---

## 29. Demo Data and Seed Script

Create a database seed script containing fictional demonstration data:

- 1 central government super admin.
- 12 government ministries.
- 30 government departments.
- 12 ministry administrators.
- 50 government officers.
- 100 citizens.
- 500 citizen complaints.
- 100 government projects.
- Multiple fiscal years.
- Budget allocations.
- Expenditure transactions.
- Ministry performance rankings.
- Notifications.
- Announcements.

Provide development-only demo credentials in the README.

Clearly label all seeded government statistics as fictional demonstration data.

Never run demo seeding automatically in production.

---

## 30. Docker and Deployment

Create:

- Frontend Dockerfile.
- Backend Dockerfile.
- Docker Compose configuration.
- MongoDB replica set configuration for local transaction support.
- Redis container configuration.
- MinIO storage configuration.
- Nginx configuration.
- Health checks.
- Persistent storage volumes.
- GitHub Actions CI/CD pipeline.
- Production environment configuration examples.
- Database backup and recovery documentation.

The entire local development application should be runnable using:

docker compose up --build

Also provide instructions for running frontend and backend separately using npm.

---

## 31. Required Environment Variables

Create a complete .env.example file with placeholders for:

- NODE_ENV
- PORT
- CLIENT_URL
- MONGODB_URI
- REDIS_URL
- JWT_ACCESS_SECRET
- JWT_REFRESH_SECRET
- ACCESS_TOKEN_EXPIRY
- REFRESH_TOKEN_EXPIRY
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASSWORD
- STORAGE_PROVIDER
- AWS_REGION
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- AWS_BUCKET_NAME
- S3_ENDPOINT
- AI_API_KEY
- AI_PROVIDER

Validate required environment variables at application startup.

Never commit actual secrets.

---

## 32. Development Execution Plan

Follow these implementation phases.

### Phase 1: Architecture and Initialization

- Inspect the existing repository.
- Preserve useful existing code.
- Create project structure.
- Configure dependencies.
- Design database schemas.
- Document architecture and data flow.

### Phase 2: Authentication

- Implement authentication.
- Implement user roles and permissions.
- Implement protected routes.
- Implement account management.

### Phase 3: Citizen Module

- Build citizen dashboard.
- Implement complaint registration.
- Implement evidence upload.
- Implement complaint tracking.
- Implement feedback and appeals.

### Phase 4: Ministry Module

- Build ministry dashboard.
- Implement complaint verification.
- Implement officer assignment.
- Implement project management.
- Implement working plans.

### Phase 5: Financial Module

- Implement national budget management.
- Implement ministry budget allocation.
- Implement budget requests.
- Implement expenditure tracking.
- Implement financial approvals.

### Phase 6: Central Government Module

- Build super admin dashboard.
- Implement ministry management.
- Implement government monitoring.
- Implement ministry rankings.
- Implement audit logs.

### Phase 7: Public Analytics

- Build public transparency dashboard.
- Implement dynamic charts.
- Implement geographical visualization.
- Implement public reports.

### Phase 8: Real-Time Features

- Implement Socket.IO.
- Implement notifications.
- Implement Redis caching.
- Implement background jobs.

### Phase 9: Security and Testing

- Implement security controls.
- Run automated tests.
- Fix API errors.
- Fix frontend errors.
- Verify financial calculations.
- Verify role permissions.
- Verify accessibility.

### Phase 10: Deployment

- Configure Docker.
- Configure Nginx.
- Configure CI/CD.
- Generate API documentation.
- Complete README.
- Verify local deployment.

---

## 33. Mandatory Instructions for Codex

1. Do not stop after generating the project structure.
2. Do not provide only code snippets or explanations.
3. Create and modify actual files in the repository.
4. Implement both frontend and backend.
5. Connect every functional frontend feature to backend APIs.
6. Do not leave nonfunctional buttons or placeholder pages.
7. Do not use hardcoded dashboard statistics except explicitly labeled demo data.
8. Use reusable and maintainable components.
9. Implement loading, empty, success, and error states.
10. Maintain consistent UI design throughout the application.
11. Install and verify required dependencies.
12. Run linting, builds, and tests after each major implementation phase.
13. Fix discovered errors before marking a phase complete.
14. Never silently bypass authentication or authorization to make a feature work.
15. Never expose private data in public APIs.
16. Document important architectural decisions.
17. Maintain a TASKS.md file containing completed, pending, and blocked tasks.
18. Maintain a PROGRESS.md file documenting implementation progress.
19. Continue implementing phases without repeatedly asking for approval for routine coding decisions.
20. Ask for clarification when an essential requirement cannot be safely inferred.
21. Do not perform paid cloud deployments or destructive operations without authorization.
22. Clearly identify any features that require external credentials or manual configuration.
23. Do not claim production readiness without testing and documenting remaining security and operational limitations.

## 34. Final Deliverables

Deliver:

- Fully functional React frontend.
- Fully functional Node.js and Express backend.
- MongoDB database integration.
- Redis caching and background processing.
- Secure authentication and authorization.
- Citizen grievance management system.
- Ministry administration system.
- Central government super admin system.
- Government budget management system.
- Government project management system.
- Ministry performance ranking system.
- Public transparency dashboard.
- Real-time notification system.
- Geographical analytics.
- Financial reporting system.
- Automated tests.
- Database seed scripts.
- Swagger API documentation.
- Docker deployment configuration.
- CI/CD pipeline.
- Complete README.
- System architecture diagram.
- Database ER diagram.
- API documentation.
- Security and deployment checklist.

Begin by inspecting the current repository, creating the implementation plan, and initializing the project. Then implement each phase in sequence.

Do not merely describe how to build GovVision. Build it.
