# Custom Dashboard Builder

## Overview

A responsive Custom Dashboard Builder web application that allows users to configure dashboards using draggable widgets (Charts, Tables, KPI Cards) powered by Customer Order data. Users can create, customize, and arrange various visualization widgets on a grid-based dashboard layout.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled using Vite
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **State Management**: React Context API (DashboardContext for widget state)
- **Data Fetching**: TanStack React Query for server state management
- **Routing**: Wouter (lightweight React router)
- **Grid System**: react-grid-layout for drag-and-drop dashboard widgets
- **Charts**: Recharts for data visualization (Bar, Line, Area, Pie, Scatter charts)
- **Date Handling**: dayjs for date manipulation

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Pattern**: RESTful API with JSON responses
- **Validation**: Zod for request/response validation
- **Development Server**: Vite dev server with HMR, proxied through Express

### Data Storage
- **Database**: PostgreSQL via Neon Serverless
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all database table definitions

### Project Structure
```
/client          - React frontend application
  /src
    /components  - UI components (shadcn/ui library)
    /context     - React Context providers
    /hooks       - Custom React hooks
    /lib         - Utility functions and query client
    /pages       - Route page components
    /services    - API service functions
    /widgets     - Dashboard widget components
/server          - Express backend
  db.ts          - Database connection
  routes.ts      - API route definitions
  storage.ts     - Database access layer
  vite.ts        - Vite dev server integration
/shared          - Shared types and schemas
  schema.ts      - Drizzle database schema
```

### Key Design Patterns
- **Separation of Concerns**: Shared schema between frontend and backend
- **Type Safety**: Full TypeScript coverage with Zod validation
- **Component Library**: Comprehensive shadcn/ui components for consistent UI
- **API Layer**: Centralized API service functions in `/client/src/services/api.ts`

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL database
- Connection configured via `DATABASE_URL` environment variable
- Uses WebSocket connections for serverless compatibility

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessible components
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library

### Build Tools
- **Vite**: Frontend build tool with React plugin
- **esbuild**: Backend bundling for production
- **Drizzle Kit**: Database migration tooling

### Development Tools
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **@replit/vite-plugin-cartographer**: Replit-specific development tools