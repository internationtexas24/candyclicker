# Candy Clicker Game

## Overview

Candy Clicker is a browser-based incremental clicker game built as a full-stack web application. Players click to earn candies, purchase buildings and upgrades to automate candy production, and unlock achievements as they progress. The game features real-time progress tracking, automatic saving, and a polished UI with candy-themed styling.

The application uses a modern React frontend with a Node.js/Express backend, PostgreSQL database for persistence, and integrates with Replit's authentication system for user management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the client application
- **Vite** as the build tool and development server
- **React Router (Wouter)** for client-side routing
- **TanStack Query** for server state management and API caching
- **Shadcn/UI** component library built on Radix UI primitives
- **Tailwind CSS** for styling with custom candy-themed color palette

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with `/api` prefix for all endpoints
- **Session-based authentication** using express-session with PostgreSQL storage
- **Middleware chain** for request logging, JSON parsing, and error handling
- **Storage abstraction layer** with interface-based design for database operations

### Data Storage
- **PostgreSQL** database using Neon serverless hosting
- **Drizzle ORM** for type-safe database operations and schema management
- **Database schema** includes:
  - Users table for authentication (required by Replit Auth)
  - Sessions table for session storage
  - Game saves with candy counts, production rates, and playtime
  - Buildings table for tracking owned structures
  - Upgrades table for purchased enhancements
  - Achievements table for unlocked milestones

### Game Logic Architecture
- **Configuration-driven** building and upgrade systems with centralized cost/effect calculations
- **Real-time production** calculation based on owned buildings and purchased upgrades
- **Achievement system** with configurable requirements and automatic unlock detection
- **Auto-save functionality** with optimistic updates and error handling
- **Click animation system** with visual feedback and floating damage numbers

### Authentication & Authorization
- **Replit OAuth integration** using OpenID Connect
- **Passport.js** strategy for handling authentication flow
- **Session management** with PostgreSQL-backed session store
- **User profile** integration with Replit user data (avatar, name, email)

### State Management
- **Client state** managed through React hooks and TanStack Query
- **Server state** synchronized via API calls with optimistic updates
- **Real-time updates** through periodic polling for passive candy generation
- **Local state** for UI interactions (animations, loading states, notifications)

## External Dependencies

### Core Runtime
- **Node.js** server runtime with ES modules
- **PostgreSQL** database (Neon serverless)
- **Replit hosting** platform with integrated authentication

### Authentication & Session Management
- **Replit OAuth** (OpenID Connect) for user authentication
- **connect-pg-simple** for PostgreSQL session storage
- **Passport.js** with OpenID Client strategy

### Database & ORM
- **Drizzle ORM** for type-safe database operations
- **Drizzle Kit** for database migrations and schema management
- **@neondatabase/serverless** for PostgreSQL connection pooling

### UI Framework & Styling
- **Radix UI** primitive components for accessible UI elements
- **Tailwind CSS** for utility-first styling
- **Lucide React** for consistent iconography
- **Custom fonts** (Fredoka One for candy theme, Inter for body text)

### Development Tools
- **Vite** for fast development and optimized builds
- **TypeScript** for type safety across frontend and backend
- **ESBuild** for server-side bundling in production
- **Replit-specific plugins** for development environment integration