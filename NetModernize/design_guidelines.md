# Design Guidelines: AI-Powered .NET Migration Tool

## Design Approach

**Selected Approach:** Design System-Based (Developer Tool Pattern)  
**Primary References:** Linear, GitHub, Vercel Dashboard, VS Code  
**Justification:** This is a utility-focused developer tool requiring clarity, efficiency, and information density over visual flair. The interface must support complex workflows (file upload, code analysis, progress tracking) while maintaining professional polish.

---

## Core Design Principles

1. **Technical Clarity:** Every element serves a functional purpose in the migration workflow
2. **Progressive Disclosure:** Complex information revealed contextually as users progress
3. **Status Transparency:** Real-time feedback on all migration stages
4. **Developer-Centric:** Interface optimized for technical users familiar with code and architecture

---

## Color Palette

### Dark Mode (Primary)
- **Background Base:** 222 14% 10% (deep charcoal)
- **Surface:** 222 14% 14% (elevated panels)
- **Surface Elevated:** 222 14% 18% (cards, modals)
- **Border:** 222 10% 25% (subtle dividers)
- **Text Primary:** 210 40% 98% (high contrast white)
- **Text Secondary:** 215 20% 65% (muted blue-gray)
- **Text Tertiary:** 215 15% 50% (subtle labels)

### Accent & Status Colors
- **Primary Brand:** 262 83% 58% (vibrant purple - migration actions)
- **Success:** 142 76% 36% (emerald - completed stages)
- **Warning:** 38 92% 50% (amber - validation issues)
- **Error:** 0 84% 60% (red - critical errors)
- **Info:** 217 91% 60% (blue - informational states)
- **Code Highlight:** 291 64% 42% (violet - syntax emphasis)

### Light Mode (Secondary)
- **Background Base:** 0 0% 100% (pure white)
- **Surface:** 210 20% 98% (off-white panels)
- **Surface Elevated:** 0 0% 100% (white cards)
- **Border:** 214 32% 91% (light gray dividers)
- **Text Primary:** 222 47% 11% (near black)
- **Text Secondary:** 215 14% 34% (dark gray)

---

## Typography

### Font Families
- **Primary Interface:** Inter (via Google Fonts) - Clean, modern, excellent readability
- **Code/Monospace:** JetBrains Mono (via Google Fonts) - Developer-optimized, clear code display
- **Limit:** 2 font families for performance

### Type Scale
- **Hero Heading:** text-5xl font-bold (48px) - Main landing headline
- **Section Heading:** text-3xl font-semibold (30px) - Major sections
- **Card Title:** text-xl font-semibold (20px) - Component headers
- **Body Large:** text-base font-normal (16px) - Primary content
- **Body:** text-sm font-normal (14px) - Standard UI text
- **Caption:** text-xs font-medium (12px) - Labels, metadata
- **Code:** text-sm font-mono (14px) - Code snippets, file names

---

## Layout System

### Spacing Primitives
**Core Units:** Tailwind units of 1, 2, 3, 4, 6, 8, 12, 16, 24  
**Rationale:** Consistent 4px base grid (1 = 4px) with strategic larger gaps

### Container Strategy
- **Max Width:** max-w-7xl (1280px) for main content
- **Dashboard Panels:** max-w-full with internal padding px-6
- **Code Viewers:** max-w-6xl with overflow handling
- **Modals:** max-w-4xl for upload/configuration dialogs

### Grid Patterns
- **Main Dashboard:** 12-column grid (grid-cols-12)
- **File Tree Sidebar:** col-span-3 (3/12 width)
- **Main Content Area:** col-span-9 (9/12 width)
- **Progress Cards:** grid-cols-1 md:grid-cols-2 lg:grid-cols-4 (responsive)

### Vertical Rhythm
- **Section Spacing:** py-16 for major sections
- **Component Spacing:** space-y-8 between related components
- **Card Padding:** p-6 for content cards
- **Tight Grouping:** space-y-2 for form elements

---

## Component Library

### Navigation
- **Top Bar:** Fixed header with logo, navigation links, user profile (h-16, border-b)
- **Sidebar:** Collapsible file tree with icons (w-64, transition-all)
- **Breadcrumbs:** Path indicator for nested views (text-sm, text-secondary)

### Upload Interface
- **Drop Zone:** Dashed border, large centered icon, hover state with scale transform
- **File List:** Table with name, size, type columns, remove action
- **Upload Button:** Primary purple with loading spinner state

### Progress Dashboard
- **Stage Cards:** 4-column grid showing Analysis → Conversion → Validation → Output
- **Status Badge:** Pill shape with icon (Pending/In Progress/Complete/Error)
- **Progress Bar:** Linear gradient fill with percentage label
- **Timeline:** Vertical connector showing sequential stages

### Code Display
- **Comparison View:** Split-pane layout (grid-cols-2) with "Before/After" labels
- **Syntax Highlighting:** VS Code-inspired color scheme (use Prism.js or highlight.js)
- **Line Numbers:** Absolute positioned, monospace, text-xs, text-tertiary
- **Diff Indicators:** Green (+) for additions, red (-) for removals, yellow (~) for modifications

### Data Visualization
- **Architecture Diagram:** SVG-based visual showing three-tier structure
- **File Tree:** Nested accordion with folder/file icons (Heroicons)
- **Migration Report:** Expandable sections with metrics cards

### Forms & Inputs
- **Text Fields:** Outlined style, focus ring in primary color, helper text below
- **Select Dropdowns:** Native select with custom arrow icon
- **Checkboxes:** Square with checkmark icon, primary color when selected
- **Buttons:**
  - Primary: bg-primary text-white with hover brightness
  - Secondary: border-primary text-primary with hover bg
  - Outline on Images: backdrop-blur-sm bg-white/10 border-white/30

### Overlays
- **Modal:** Centered, max-w-4xl, backdrop-blur with overlay
- **Toast Notifications:** Bottom-right stack, 5-second auto-dismiss
- **Loading States:** Skeleton screens for code views, spinner for actions

---

## Animation Guidelines

**Philosophy:** Minimal, purposeful animations that enhance usability

### Permitted Animations
- **Page Transitions:** Fade in content (duration-200)
- **Progress Updates:** Smooth fill animations (duration-300 ease-in-out)
- **Hover States:** Subtle scale (scale-105) or brightness changes
- **Drawer Open/Close:** Slide transitions (transition-transform)
- **Status Changes:** Color crossfade (transition-colors duration-200)

### Forbidden Animations
- No autoplay carousels or rotating elements
- No parallax scrolling effects
- No decorative particle systems
- No excessive micro-interactions

---

## Page Structure

### Landing/Hero Section
- **Height:** min-h-screen with centered content (not forced 100vh)
- **Layout:** Two-column grid (text left, visual right)
- **Content:** 
  - Hero headline: "Migrate Legacy .NET to Modern .NET 8 with AI"
  - Subheading: Technical value proposition
  - CTA buttons: "Start Migration" (primary) + "View Demo" (secondary)
  - Trust indicators: "100% Business Logic Preserved" badge
- **Visual:** Abstract illustration of code transformation (not a literal screenshot)

### Features Section (py-24)
- **Grid:** 3-column layout (grid-cols-1 md:grid-cols-3)
- **Cards:** Icon, title, description format
  - Automated Analysis (chart icon)
  - AI-Powered Conversion (sparkles icon)
  - Quality Assurance (shield-check icon)

### How It Works (py-24)
- **Layout:** Numbered step cards with connector lines
- **Steps:** 
  1. Upload Project Files
  2. AI Analysis & Planning
  3. Automated Migration
  4. Download Modern Code

### Dashboard/App Interface
- **Layout:** Sidebar + main content area
- **Sidebar:** File tree, settings, help
- **Main:** Tabbed interface (Overview | Code View | Reports | Download)
- **Top Bar:** Project name, progress indicator, action buttons

---

## Images

### Hero Section
**Image:** Abstract 3D visualization of code transformation - geometric shapes morphing from legacy (darker, rigid cubes) to modern (brighter, fluid forms) with subtle connection lines. Purple-blue gradient overlay.  
**Placement:** Right side of hero (col-span-6), max-h-[500px]  
**Style:** Rounded corners (rounded-xl), subtle shadow

### Feature Section Icons
Use Heroicons from CDN - specific icons:
- `DocumentMagnifyingGlassIcon` (Analysis)
- `SparklesIcon` (AI Conversion)
- `ShieldCheckIcon` (Quality)
- `ArrowPathIcon` (Migration)

### Architecture Diagram
**Image:** Clean, technical diagram showing:
- Left: Legacy .NET Framework stack (Windows Forms → Business Layer → Data Layer)
- Center: AI migration arrow
- Right: Modern .NET 8 stack (Blazor → Web API → Business Layer → Data Layer)  
**Placement:** In "How It Works" section, full width, my-16

---

## Accessibility & Dark Mode

- **Default Mode:** Dark (developer preference)
- **Toggle:** Top-right corner, sun/moon icon
- **Consistency:** All inputs, code blocks, and surfaces respect mode
- **Contrast:** WCAG AAA compliance for text, AA for interactive elements
- **Focus States:** 2px ring in primary color, offset by 2px
- **Keyboard Navigation:** Full support with visible focus indicators

---

## Technical Specifications

### Icon Library
**Selected:** Heroicons (via CDN)  
**Usage:** Import outline style for interface, solid for emphasis

### Performance
- Font preloading for Inter and JetBrains Mono
- Lazy load code syntax highlighting library
- Debounce file upload processing
- Virtual scrolling for large file lists

### Responsive Breakpoints
- Mobile: < 768px (single column, stacked layout)
- Tablet: 768px - 1024px (2-column where appropriate)
- Desktop: > 1024px (full 12-column grid)

---

**Design Deliverable:** A professional, developer-focused interface that prioritizes clarity and efficiency while maintaining modern aesthetic standards. The design balances technical complexity with intuitive workflows, ensuring developers can confidently migrate legacy applications with full transparency into the AI-powered process.