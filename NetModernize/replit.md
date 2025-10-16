# AI-Powered .NET Migration Tool

## Overview

This application is an AI-powered tool designed to automatically migrate legacy .NET Framework 4.8 applications to modern .NET 8 three-tier architecture. The system analyzes uploaded legacy codebases, extracts business logic and architectural patterns, and uses OpenAI's GPT models to transform the code into a modernized structure featuring Blazor UI, Web API layers, and clean separation of concerns. The tool provides real-time progress tracking, validation reports, and downloadable modernized code packages.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Component System**: Shadcn/ui component library built on Radix UI primitives, following a "New York" style variant with dark mode as the primary theme. The design follows a developer-tool pattern inspired by Linear, GitHub, and VS Code, prioritizing technical clarity and information density over visual flair.

**State Management**: TanStack Query (React Query) for server state management with infinite stale time and disabled refetching by default, optimized for static data with manual invalidation patterns.

**Routing**: Wouter for lightweight client-side routing with support for home page, dashboard, and 404 pages.

**Styling**: Tailwind CSS with custom design tokens defined in CSS variables, supporting both light and dark themes. Custom elevation classes (`hover-elevate`, `active-elevate-2`) provide consistent interaction feedback.

**Key Features**:
- File upload interface with drag-and-drop support for .NET solution files
- Real-time migration progress dashboard with stage tracking
- Code comparison view showing before/after transformations
- Theme toggle with persistent localStorage preference
- Responsive design with mobile breakpoints at 768px

### Backend Architecture

**Server Framework**: Express.js running on Node.js with TypeScript.

**API Design**: RESTful endpoints following resource-based patterns:
- `/api/projects` - CRUD operations for migration projects
- `/api/projects/:id/upload` - Multi-file upload with multer
- `/api/projects/:id/migrate` - Trigger AI migration process
- `/api/projects/:id/download` - Package and download modernized code

**File Processing**: Multer middleware for handling multipart/form-data uploads, storing files in memory before processing. Archiver library used to create zip packages of modernized code.

**AI Integration**: OpenAI GPT-5 model integration with resilient error handling:
- Codebase analysis (extracting business logic, data models, UI components)
- Code modernization (converting to .NET 8 architecture)
- Validation and quality assurance
- **Timeout Configuration**: 5-minute timeout for all API calls (increased from 2 minutes)
- **Retry Logic**: Exponential backoff with 3 retries (5s, 10s, 20s delays) for failed API calls
- **Incremental Processing**: Files are converted and saved individually, continuing even if some fail

**Data Storage**: Dual storage strategy with in-memory implementation (MemStorage) as the current implementation, designed with an interface (IStorage) to allow easy migration to PostgreSQL with Drizzle ORM. The schema is pre-defined but the database layer is abstracted.

**Migration Pipeline**:
1. File upload and storage
2. AI-powered analysis phase
3. Code conversion to modern .NET 8 structure
4. Validation and iterative refinement
5. Package generation and download

### Data Architecture

**Schema Design** (PostgreSQL-ready with Drizzle ORM):

**Migration Projects Table**:
- Tracks individual migration projects
- Status field: pending → analyzing → converting → validating → completed/error
- Progress tracking as percentage string
- Timestamps for creation and updates

**Uploaded Files Table**:
- Stores original legacy codebase files
- Links to parent project via projectId foreign key
- Captures file metadata (name, type, size) and full content

**Migration Results Table**:
- Stores AI-generated outputs per project
- JSONB fields for flexible schema:
  - `analysisReport`: Extracted business logic, data models, dependencies
  - `modernizedFiles`: Array of transformed code files with layer assignments
  - `migrationReport`: Validation results and migration summary
- Conversion tracking fields (added for incremental saves):
  - `totalFiles`: Total number of files to convert
  - `convertedFiles`: Successfully converted file count
  - `failedFiles`: Failed conversion count
  - `failedFileNames`: Array of failed file names

**Data Flow**: Files are uploaded → stored with metadata → analyzed by AI → results saved incrementally during conversion → packaged for download. All operations use async/await patterns with proper error handling. Old results are deleted before each migration run to prevent stale data.

### Authentication & Session Management

Currently, the application does not implement authentication or session management. The architecture includes `connect-pg-simple` in dependencies, suggesting planned session support with PostgreSQL backing. Future implementation would likely use Express sessions with secure cookie configuration.

## External Dependencies

### AI Services
- **OpenAI API**: GPT-5 model for code analysis and modernization
  - API key configured via `OPENAI_API_KEY` environment variable
  - Used for three core operations: analyze, convert, validate

### Database Services
- **Neon Database**: PostgreSQL serverless provider (`@neondatabase/serverless`)
  - Connection via `DATABASE_URL` environment variable
  - Drizzle ORM configured but database currently not in use (MemStorage active)

### Third-Party Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives (accordion, dialog, dropdown, popover, etc.)
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **React Hook Form**: Form state management with Zod resolver for validation
- **Archiver**: ZIP file generation for downloadable code packages
- **Multer**: Multipart form data handling for file uploads
- **Date-fns**: Date manipulation and formatting utilities

### Development Tools
- **Vite**: Build tool and dev server with HMR support
- **Replit-specific plugins**: Runtime error overlay, cartographer, dev banner (development only)
- **ESBuild**: Production bundling for server-side code
- **TypeScript**: Type safety across client and server code

### Design Resources
- **Google Fonts**: Inter (UI text) and JetBrains Mono (code display)
- **Attached Assets**: Stock images stored in `attached_assets/stock_images/`

### Build & Deployment Configuration
- Development: tsx for TypeScript execution with NODE_ENV=development
- Production: Vite builds client, esbuild bundles server to ESM format
- Database migrations: Drizzle Kit with push command (currently unused)