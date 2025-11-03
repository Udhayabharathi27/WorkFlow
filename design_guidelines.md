# Design Guidelines: Legal Transcription Task Management System

## Design Approach

**Selected Framework:** Design System Approach - Linear/Notion-inspired productivity interface
**Rationale:** This is a utility-focused, data-intensive application where clarity, efficiency, and workflow visualization are paramount. Drawing from Linear's clean aesthetic and Notion's information hierarchy.

## Core Design Principles

1. **Professional Clarity:** Clean, distraction-free interface optimized for rapid task processing
2. **Workflow Visibility:** Visual stage indicators that communicate status at a glance
3. **Information Density Balance:** Maximize data visibility while maintaining breathing room
4. **Action-Oriented:** Clear CTAs and state changes guide users through workflow stages

---

## Typography System

**Font Stack:** Inter (primary), system-ui fallback via Google Fonts CDN

**Hierarchy:**
- Page Titles: text-2xl, font-semibold (Dashboard, Job Details)
- Section Headers: text-lg, font-semibold (Stage names, Table headers)
- Card Titles/Job Names: text-base, font-medium
- Body Text: text-sm, font-normal (Job descriptions, remarks)
- Labels/Metadata: text-xs, font-medium, uppercase tracking-wide (Status badges, timestamps)
- Buttons: text-sm, font-medium

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 3, 4, 6, 8, 12, 16**
- Component padding: p-4 to p-6
- Section spacing: gap-4 to gap-8
- Page margins: p-6 to p-8
- Card spacing: p-4 to p-6

**Grid Structure:**
- Dashboard: Full-width layout with sidebar navigation (w-64 sidebar, flex-1 main)
- Content max-width: max-w-7xl mx-auto
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for stage cards

---

## Component Library

### Authentication Pages
**Login/Register:**
- Centered card layout (max-w-md mx-auto, mt-16)
- Clean form with stacked inputs (space-y-4)
- Logo/company name at top (mb-8)
- Primary action button full-width
- Link to alternate auth page (text-sm, centered)
- No hero images - minimal, focused authentication experience

### Navigation
**Sidebar (Desktop):**
- Fixed left sidebar (w-64, h-screen)
- Logo/brand at top (p-6)
- Navigation items with icons (Heroicons via CDN)
- Active state: subtle background, medium font-weight
- User profile at bottom with logout option

**Mobile:**
- Hamburger menu icon (top-left)
- Slide-out drawer navigation
- Overlay backdrop when open

### Dashboard - Job Overview

**Stage Cards (Top Section):**
- Four-column grid showing workflow stages
- Each card displays: Stage name, job count, completion percentage
- Card structure: rounded-lg, border, p-6
- Visual stage indicators: Progress bars or circular progress (using percentage)
- Hover state: subtle lift with shadow

**Jobs Table:**
- Full-width table with sticky header
- Columns: Job ID, Client Name, Description, Stage, Assignee, Deadline, Actions
- Row hover state for interactivity
- Stage column: Pill-shaped badges with stage names
- Actions: Icon buttons (edit, view details, delete)
- Search bar above table (w-full md:w-96, with search icon from Heroicons)
- Filter dropdowns: Stage filter, Assignee filter, Date range (inline, flex layout)

**Create Job Button:**
- Prominent placement (top-right of dashboard)
- Primary button with plus icon
- Opens modal or navigates to creation form

### Job Detail Page

**Header Section:**
- Job title (text-2xl, font-semibold)
- Breadcrumb navigation (Dashboard > Jobs > Job #)
- Action buttons row (Edit, Delete, Export) aligned right

**Workflow Progress Visualization:**
- Horizontal stepper showing all four stages
- Active stage highlighted, completed stages marked, upcoming stages muted
- Connector lines between stages
- Each step shows: Stage name, status icon, timestamp if completed

**Information Grid (Two Columns):**
- Left column: Job metadata card (Client, Assignee, Created date, Deadline)
- Right column: Stage-specific details and actions
- Cards with rounded-lg, border, p-6

**Remarks/Comments Section:**
- Timeline-style comment thread
- Each remark: avatar placeholder, author name, timestamp, comment text
- Add remark form: textarea with submit button at bottom
- Chronological ordering (newest first or last based on UX preference)

**Stage Actions:**
- Prominent "Move to Next Stage" button when user has permission
- Stage-specific forms (e.g., QC checklist items, proofreading notes)
- Conditional rendering based on current stage

### Modal Components

**Create/Edit Job Modal:**
- Overlay backdrop with centered modal (max-w-2xl)
- Form fields: Client name, Description (textarea), Assignee (dropdown), Deadline (date picker)
- Two-button footer: Cancel (secondary), Save (primary)

**Confirmation Dialogs:**
- Smaller modal (max-w-md)
- Warning icon for destructive actions
- Clear action description
- Cancel + Confirm buttons

### Form Elements

**Input Fields:**
- Consistent height (h-10 to h-11)
- Border with focus ring
- Label above input (text-sm, font-medium, mb-2)
- Error states: red border, error message below (text-xs)

**Dropdowns/Selects:**
- Match input field styling
- Chevron icon indicator
- Custom styling for better consistency

**Date Pickers:**
- Native HTML5 date input styled consistently
- Or custom calendar dropdown for better UX

**Textareas:**
- Minimum height (min-h-32)
- Resize vertical only
- Same border/focus treatment as inputs

### Status Badges

**Stage Indicators:**
- Pill shape (rounded-full, px-3, py-1)
- Icons from Heroicons (optional): assignment (clipboard), editing (pencil), QC (check-circle), proofreading (document-check)
- Text size: text-xs, font-medium

### Buttons

**Primary Actions:**
- Solid fill, rounded-md, px-4, py-2
- Font-weight: medium
- Icons positioned left of text (gap-2)

**Secondary Actions:**
- Border style, same dimensions as primary
- Slightly muted appearance

**Icon Buttons:**
- Square (w-8 h-8 to w-10 h-10)
- Centered icon
- Hover background change

**Buttons on Images:**
- Not applicable - no hero images in this application

### Data Tables

**Structure:**
- Responsive: horizontal scroll on mobile, full table on desktop
- Alternating row backgrounds for easier scanning (optional subtle stripe)
- Cell padding: px-4 py-3
- Header: sticky top-0, font-medium, border-bottom

**Action Columns:**
- Right-aligned
- Icon-only buttons or dropdown menu for multiple actions
- Consistent spacing between action icons (gap-2)

---

## Responsive Behavior

**Breakpoints:**
- Mobile: base (< 768px)
- Tablet: md (768px+)
- Desktop: lg (1024px+)

**Mobile Adaptations:**
- Sidebar becomes drawer/hamburger menu
- Stage cards stack vertically (grid-cols-1)
- Tables show key columns only or convert to card layout
- Form fields stack (single column)
- Reduce padding (p-4 instead of p-6)

---

## Animations

**Minimal, Purposeful Motion:**
- Modal entrance/exit: fade + slight scale (duration-200)
- Dropdown menus: fade down (duration-150)
- Button hover: subtle background transition (transition-colors)
- Stage progression: smooth opacity/scale changes when updating status
- No scroll-triggered animations
- No complex loading animations - simple spinner only

---

## Accessibility

- All interactive elements keyboard navigable
- Focus visible states on all inputs, buttons, links
- ARIA labels for icon-only buttons
- Semantic HTML throughout
- Sufficient contrast ratios
- Screen reader friendly status updates

---

## Icons

**Library:** Heroicons (outline style) via CDN
**Usage:**
- Navigation items (home, list, users, settings)
- Action buttons (plus, pencil, trash, eye, chevrons)
- Status indicators (check-circle, clock, alert-circle)
- Form inputs (search, calendar, chevron-down)
- Consistent sizing: w-5 h-5 for inline, w-6 h-6 for standalone

---

## Images

**No Hero Images:** This is a business application focused on workflow and data - no marketing/landing page elements needed. All visual interest comes from clean layout, typography hierarchy, and functional design elements.