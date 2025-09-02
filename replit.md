# CoreAyur - Wellness Web Application

## Overview

CoreAyur is a full-stack wellness web application focused on personalized gut health and habit tracking. The application provides users with a conversational intake experience, generates AI-driven insights based on Ayurvedic principles, and offers daily tracking capabilities for food, water, mood, sleep, and digestive health. The platform emphasizes a modern, approachable design with gentle behavioral nudges to support sustainable wellness habits.

The application follows a modular architecture designed for scalability, with clear separation between frontend presentation, backend business logic, and data persistence layers. The system is built to accommodate future enhancements including mobile applications and advanced AI/ML integrations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client application is built using React with TypeScript, employing a component-based architecture with modern development practices:

- **UI Framework**: React 18 with TypeScript for type safety and developer experience
- **Styling**: TailwindCSS with shadcn/ui component library for consistent, accessible design system
- **Color Scheme**: Soft greens (#A7C957), neutrals (#F3F4F6), and accent colors (#4C5C68) to create a calming, professional appearance
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite for fast development builds and hot module replacement

The frontend follows a page-based structure with four main user flows:
- Landing page with clear value proposition
- Conversational intake form using chat-style UI
- Personalized insights display with recommended habits
- Daily tracking dashboard with progress visualization

### Backend Architecture
The server is built using Express.js with TypeScript, following RESTful API principles:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Design**: RESTful endpoints with consistent JSON responses
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Logging**: Request/response logging for API endpoints with performance metrics

Key API endpoints include:
- `/api/intake` - Process conversational intake form submissions
- `/api/log` - Handle daily wellness tracking entries
- `/api/insights` - Generate and retrieve personalized insights
- `/api/habits` - Manage user habit recommendations and completions

The backend uses a modular storage abstraction layer (IStorage interface) that currently implements in-memory storage for MVP but is designed to easily accommodate database integration.

### Data Storage Architecture
The application uses a flexible data storage approach with schema-first design:

- **Schema Definition**: Drizzle ORM with PostgreSQL schema definitions in shared directory
- **Database**: Configured for PostgreSQL with Neon serverless database
- **Migration Strategy**: Drizzle-kit for database migrations and schema management
- **Development Storage**: In-memory storage implementation for rapid prototyping
- **Production Ready**: Database configuration prepared for PostgreSQL deployment

Data models include:
- Users with email-based identification
- Intake responses capturing lifestyle and health information
- Daily logs for tracking water, mood, sleep, gut health, and meals
- User habits with completion tracking
- AI-generated insights linked to user profiles

### Component and Design System
The application implements a comprehensive design system built on shadcn/ui:

- **Typography**: Inter font family for clean, readable text
- **Layout**: Responsive design with mobile-first approach
- **Components**: Reusable UI components including forms, cards, charts, and navigation
- **Accessibility**: ARIA-compliant components with proper focus management
- **Theming**: CSS custom properties for consistent color and spacing variables

### Development and Build Pipeline
The project uses modern development tooling for efficiency and code quality:

- **Package Management**: npm with lockfile for reproducible builds
- **Build Process**: Vite for frontend bundling, esbuild for server compilation
- **Development**: Hot module replacement and runtime error overlay
- **Type Checking**: Strict TypeScript configuration across client and server
- **Code Organization**: Monorepo structure with shared types and utilities

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Router (Wouter)
- **Backend Framework**: Express.js with TypeScript support
- **Build Tools**: Vite, esbuild for modern JavaScript bundling

### Database and ORM
- **Database**: Neon Database (@neondatabase/serverless) for serverless PostgreSQL
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle-kit for migrations and schema generation
- **Validation**: Zod for runtime type validation and schema creation

### UI and Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: TailwindCSS for utility-first styling approach
- **Icons**: Lucide React for consistent iconography
- **Animations**: Class Variance Authority for component variants

### State Management and Data Fetching
- **Server State**: TanStack React Query for caching and synchronization
- **Form Handling**: React Hook Form with Hookform Resolvers for validation
- **Date Utilities**: date-fns for date manipulation and formatting

### Development and Tooling
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Development**: Replit-specific plugins for cloud development environment
- **Chart Visualization**: Recharts for progress tracking displays
- **Image Handling**: Prepared for future AI-powered food image analysis

### Utility Libraries
- **Styling Utilities**: clsx and tailwind-merge for conditional styling
- **Command Palette**: cmdk for search and command interfaces
- **Carousel**: Embla Carousel for image/content sliders
- **CSS Processing**: PostCSS with Autoprefixer for browser compatibility

The architecture prioritizes modularity and extensibility, allowing for easy integration of additional features such as mobile applications, advanced AI/ML models for food analysis, and expanded wellness tracking capabilities.