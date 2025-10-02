# Civic Sphere Web Application

## Overview

The Civic Sphere Web Application is a comprehensive civic issue reporting and management platform designed to connect citizens, staff, and administrators in addressing community problems. The application enables citizens to report civic issues (such as road maintenance, street lighting, waste management, etc.), allows staff to manage and resolve these issues, and provides administrators with oversight and analytics capabilities.

Built as a full-stack web application with a mobile-first design approach, the platform features Instagram-style issue feeds, AI-powered issue classification, real-time voting and commenting systems, and comprehensive role-based dashboards for different user types.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript, implementing a component-based architecture with shadcn/ui for consistent design patterns. The application uses a mobile-first approach with dedicated layouts for different screen sizes. Key architectural decisions include:

- **Routing**: Wouter for lightweight client-side routing with role-based protected routes
- **State Management**: TanStack Query for server state management with React Query Client for caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS custom properties for theming (light/dark mode support)
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Context Management**: React Context for theme switching and multi-language support (English, Hindi, Telugu)

### Backend Architecture
The backend follows a RESTful API architecture built with Express.js and TypeScript:

- **Authentication**: Passport.js with local strategy using session-based authentication
- **Session Management**: Express sessions with configurable storage (currently using MemoryStore)
- **Password Security**: Scrypt-based password hashing with salt for security
- **API Structure**: RESTful endpoints with proper HTTP status codes and error handling
- **File Upload**: Multer middleware for handling image uploads with size limits
- **Role-based Access Control**: Middleware functions for protecting routes based on user roles

### Data Storage Solutions
The application uses a flexible data layer architecture:

- **ORM**: Drizzle ORM for type-safe database interactions with PostgreSQL
- **Database Schema**: Well-defined schema with enums for user roles, issue statuses, and categories
- **Migration Support**: Drizzle Kit for database migrations and schema management
- **Current Implementation**: In-memory storage for development with interfaces designed for easy PostgreSQL integration

### Authentication and Authorization
Multi-layered security approach:

- **Role-based System**: Three distinct user roles (citizen, staff, admin) with different permissions
- **Session Management**: Secure session handling with configurable secret and storage
- **Protected Routes**: Frontend and backend route protection based on authentication status and user roles
- **Admin Controls**: Administrative users can manage staff accounts and system-wide settings

### External Dependencies

#### Database and ORM
- **Neon Database**: Serverless PostgreSQL database service (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe ORM for database operations with PostgreSQL dialect
- **Drizzle Kit**: Database migration and schema management tools

#### AI and Machine Learning
- **OpenAI API**: Integration for AI-powered issue classification from uploaded images and automatic title generation
- **Image Processing**: Base64 image handling for AI analysis and classification

#### UI and Styling
- **Radix UI**: Comprehensive collection of accessible React components
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for creating variant-based component APIs

#### Development and Build Tools
- **Vite**: Modern build tool with hot module replacement and optimized production builds
- **TypeScript**: Type safety across the entire application stack
- **ESBuild**: Fast JavaScript bundler for server-side code compilation

#### Session and File Management
- **Connect PG Simple**: PostgreSQL session store for Express sessions
- **Multer**: Middleware for handling multipart/form-data and file uploads

#### Frontend State and Data Management
- **TanStack React Query**: Powerful data synchronization and caching library
- **React Hook Form**: Performant forms library with easy validation
- **Zod**: TypeScript-first schema validation library

#### Utilities and Helpers
- **Date-fns**: Modern JavaScript date utility library
- **Nanoid**: URL-safe unique string ID generator
- **clsx**: Utility for constructing className strings conditionally

The architecture prioritizes type safety, scalability, and maintainability while providing a responsive user experience across different devices and user roles.