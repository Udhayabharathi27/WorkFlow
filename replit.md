# TranscriptFlow - Legal Transcription Management System

## Overview

TranscriptFlow is a professional task management system designed specifically for legal transcription workflows. The application enables teams to track jobs through multiple stages (Assignment, Editing, QC, and Final Proofreading) with role-based access control, real-time collaboration through remarks, and a vibrant, data-rich dashboard interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React with TypeScript**: Type-safe component-based UI development
- **Vite**: Modern build tool providing fast HMR (Hot Module Replacement) and optimized production builds
- **Wouter**: Lightweight client-side routing solution for SPA navigation
- **TanStack Query (React Query)**: Server state management with automatic caching, refetching, and synchronization

**UI Component System**
- **shadcn/ui**: Customizable component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first styling with custom design tokens defined in `tailwind.config.ts`
- **Design Philosophy**: Modern professional dashboard with vibrant colors, sophisticated interactions, and clear visual hierarchy (detailed in `design_guidelines.md`)
- **Color-coded Workflow Stages**: Distinct colors for each stage (Assignment: Blue, Editing: Amber, QC: Purple, Proofreading: Green)

**State Management Pattern**
- Server state managed via TanStack Query with automatic invalidation
- Local UI state managed with React hooks
- Authentication state provided through Context API (`AuthProvider`)

### Backend Architecture

**Server Framework**
- **Express.js**: Node.js web application framework handling HTTP requests
- **TypeScript with ES Modules**: Modern JavaScript with static typing
- **Session-based Authentication**: JWT tokens stored in HTTP-only cookies for secure authentication

**API Design**
- RESTful endpoints under `/api` namespace
- Cookie-based authentication middleware protecting routes
- Standardized error handling and response formats
- Request logging middleware for debugging

**Key Routes**
- `/api/auth/*` - Authentication (register, login, logout, current user)
- `/api/jobs/*` - Job CRUD operations with search and filtering
- `/api/jobs/:id/remarks` - Remark management for collaborative notes

**Authentication Flow**
- Passwords hashed using bcrypt (10 salt rounds)
- JWT tokens generated with configurable session secret
- Middleware validates tokens on protected routes
- User context accessible via `req.userId` after authentication

### Data Storage

**Database**
- **PostgreSQL**: Primary relational database (configured for Neon serverless)
- **Drizzle ORM**: Type-safe database toolkit with schema-first approach
- **Migration Strategy**: Schema defined in `shared/schema.ts`, migrations in `./migrations` directory

**Schema Design**

**Users Table**
- Fields: id (UUID), username (unique), password (hashed), name, role
- Roles: admin, transcriber, editor, qc (supports role-based workflows)

**Jobs Table**
- Fields: id (UUID), jobNumber (unique), clientName, description, stage, assigneeId, deadline, timestamps
- Stages: assignment → editing → qc → proofreading (linear workflow)
- Foreign key relationship to Users via assigneeId

**Remarks Table**
- Fields: id (UUID), jobId, userId, content, createdAt
- Enables threaded collaboration and audit trail
- Foreign keys to both Jobs and Users

**Data Access Layer**
- Abstracted through `IStorage` interface in `server/storage.ts`
- `DbStorage` implementation provides methods for all database operations
- Enables future database swapping or testing with mock implementations

### External Dependencies

**Third-Party Services**
- **Neon Serverless PostgreSQL**: Cloud-hosted database with HTTP interface (@neondatabase/serverless driver)
- **Google Fonts**: Inter font family loaded via CDN for consistent typography

**Key NPM Packages**
- **@radix-ui/react-***: Accessible, unstyled UI primitives (dialogs, dropdowns, tooltips, etc.)
- **bcryptjs**: Password hashing for secure authentication
- **jsonwebtoken**: JWT token generation and verification
- **date-fns**: Date manipulation and formatting utilities
- **drizzle-orm & drizzle-kit**: ORM and migration tooling
- **zod**: Schema validation (via drizzle-zod for database schemas)

**Development Dependencies**
- **tsx**: TypeScript execution for Node.js (development server)
- **esbuild**: JavaScript bundler for production server builds
- **Replit-specific plugins**: Runtime error overlay, cartographer, dev banner (conditional on environment)

**Build & Deployment**
- Client builds to `dist/public` via Vite
- Server bundles to `dist/index.js` via esbuild
- Environment variables required: `DATABASE_URL`, `SESSION_SECRET`
- Scripts: `dev` (development), `build` (production bundle), `start` (production server)