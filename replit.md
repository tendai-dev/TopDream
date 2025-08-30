# TopDream Health Scan

## Overview

TopDream Health Scan is a comprehensive health screening application built with React/TypeScript frontend and Express/Node.js backend. The system manages patient health screenings through a multi-step workflow including family history, lifestyle assessments, physical measurements, vital signs, and blood work analysis. It provides traffic-light health band classifications (Green/Amber/Red) based on configurable thresholds and generates PDF reports for patients. The application supports role-based access for administrators, nurses, and patients with features for user management, threshold configuration, and data exports.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with protected routes and role-based access
- **State Management**: TanStack Query (React Query) for server state with custom query client
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Authentication**: Mock authentication service (prepared for Clerk integration)
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **API Design**: RESTful API with structured route handlers and middleware
- **Validation**: Zod schemas for request/response validation
- **Error Handling**: Centralized error handling middleware

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database (serverless PostgreSQL)
- **ORM**: Drizzle ORM with schema-first approach
- **Connection**: Connection pooling with @neondatabase/serverless
- **Tables**: Structured schema for users, clients, visits, and health assessment data

### Authentication and Authorization
- **Authentication Provider**: Prepared for Clerk integration (currently mock implementation)
- **Session Management**: Cookie-based sessions with secure storage
- **Role-Based Access Control**: Three roles - admin, nurse, client with route protection
- **Authorization**: Route-level and component-level access control

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, TypeScript, Vite for modern frontend development
- **UI Components**: Radix UI primitives, Tailwind CSS, Shadcn/ui component system
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing

### Backend Dependencies
- **Server Framework**: Express.js with TypeScript support via tsx
- **Database**: PostgreSQL with Neon Database hosting
- **ORM**: Drizzle ORM with PostgreSQL adapter
- **Validation**: Zod for schema validation and type safety

### Development and Build Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Styling**: PostCSS with Tailwind CSS and Autoprefixer
- **Development**: Replit development environment with custom plugins
- **Type Safety**: Full TypeScript coverage with strict configuration

### Future Integrations
- **Authentication**: Clerk for user authentication and session management
- **PDF Generation**: PDF generation capabilities for health reports
- **File Storage**: Secure file storage for generated reports and attachments
- **Email Service**: Email delivery for report distribution and notifications