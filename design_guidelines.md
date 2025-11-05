# Design Guidelines: Legal Transcription Task Management System

## Design Approach

**Selected Framework:** Modern Professional Dashboard - Vibrant, data-rich interface with sophisticated visual hierarchy
**Rationale:** A professional legal workflow application that balances visual appeal with functionality. Drawing inspiration from modern SaaS dashboards with rich color schemes and polished UI elements.

## Core Design Principles

1. **Professional Vibrancy:** Rich, purposeful color palette that conveys energy and professionalism
2. **Visual Hierarchy:** Strategic use of color, contrast, and spacing to guide attention
3. **Sophisticated Interactions:** Polished hover states, transitions, and micro-interactions
4. **Data Clarity:** Color-coded stages and status indicators for instant comprehension

---

## Color Philosophy

**Primary Palette:**
- **Primary Blue:** Vibrant blue (#3B82F6 / rgb(59, 130, 246)) for key actions and branding
- **Stage Colors:** Distinct, saturated colors for each workflow stage
  - Assignment: Deep Blue (#2563EB)
  - Editing: Vibrant Amber (#F59E0B)
  - QC: Rich Purple (#8B5CF6)
  - Proofreading: Fresh Green (#10B981)

**Accent Colors:**
- Success: Emerald green
- Warning: Amber/orange
- Error: Rose red
- Info: Sky blue

**Surface Colors:**
- Cards with subtle elevation and borders
- Alternating table rows for better scannability
- Gradient overlays for visual depth

---

## Typography System

**Font Stack:** Inter (primary), system-ui fallback via Google Fonts CDN

**Hierarchy:**
- Page Titles: text-2xl, font-bold (Dashboard, Job Details)
- Section Headers: text-lg, font-semibold (Stage names, Table headers)
- Card Titles/Job Names: text-base, font-semibold
- Body Text: text-sm, font-normal (Job descriptions, remarks)
- Labels/Metadata: text-xs, font-medium, uppercase tracking-wider (Status badges, timestamps)
- Buttons: text-sm, font-semibold

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 3, 4, 6, 8, 12, 16**
- Component padding: p-6 to p-8
- Section spacing: gap-6 to gap-8
- Page margins: p-8
- Card spacing: p-6

**Grid Structure:**
- Dashboard: Full-width layout with optional sidebar
- Content max-width: max-w-7xl mx-auto
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for stage cards

---

## Component Enhancements

### Authentication Pages
**Login/Register:**
- Centered card with gradient background
- Branded header with logo and accent color
- Form inputs with focus states and validation
- Primary button with gradient or solid vibrant color
- Subtle background pattern or gradient

### Dashboard - Job Overview

**Header Section:**
- Welcome message with user name
- Action buttons with icons (vibrant primary color)
- Background with subtle gradient or pattern

**Stage Cards (Top Section):**
- Four-column grid with distinct colors per stage
- Each card: Stage icon, name, count, progress bar
- Gradient borders or backgrounds matching stage color
- Shadow on hover with lift effect
- Color-coded progress bars

**Jobs Table:**
- Professional table with header background
- Color-coded stage badges with icons
- Row hover with background color change
- Action icons with hover states
- Sticky header with border bottom

### Job Detail Page

**Header Section:**
- Large job number with accent color
- Breadcrumb with interactive elements
- Action buttons (Edit, Delete) with appropriate styling

**Workflow Progress Visualization:**
- Large, prominent stepper with stage colors
- Active stage highlighted with color and pulse animation
- Completed stages with checkmarks and color
- Connector lines with gradient or color

**Information Cards:**
- Cards with colored left border or header
- Icons for metadata fields
- Color-coded status indicators
- Stage-specific action buttons with matching colors

### Visual Enhancements

**Gradients:**
- Subtle background gradients on cards
- Button gradients for primary actions
- Header gradients for visual interest

**Shadows:**
- Elevated cards with subtle shadows
- Deeper shadows on hover
- Drop shadows for floating elements

**Borders:**
- Colored borders for stage-specific elements
- Accent borders for active/selected states
- Border radius for modern feel

**Icons:**
- Color-matched icons for each stage
- Larger icons for visual impact
- Icon backgrounds with matching tints

---

## Responsive Behavior

**Breakpoints:**
- Mobile: base (< 768px)
- Tablet: md (768px+)
- Desktop: lg (1024px+)

**Mobile Adaptations:**
- Stack stage cards vertically
- Simplified table or card view
- Drawer navigation
- Touch-friendly button sizes

---

## Animations

**Enhanced Motion:**
- Smooth transitions on all interactive elements (duration-200 to duration-300)
- Card hover: slight lift with shadow increase
- Button hover: color shift or brightness change
- Loading states with skeleton screens or spinners
- Modal/dialog entrance with fade and scale
- Progress bar animations

---

## Accessibility

- WCAG AA contrast ratios (4.5:1 minimum)
- Keyboard navigation with visible focus states
- ARIA labels for icon-only elements
- Screen reader friendly status updates
- Color is not the only indicator (use icons + text)

---

## Icons

**Library:** Lucide React
**Usage:**
- Stage icons: Clipboard, Pencil, CheckCircle, FileText
- Action icons: Plus, Edit, Trash, Eye, Search
- Navigation: Home, List, Users, Settings
- Consistent sizing: w-5 h-5 for inline, w-6 h-6 for standalone
- Color coordination with parent elements
