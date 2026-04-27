# Design Brief

## Direction

Cool Serene Professional — Enterprise CRM optimized for sales teams with calm, trustworthy aesthetics and data clarity.

## Tone

Minimalist business interface: cool undertones, high information density, zero decoration. Professional restraint over visual richness.

## Differentiation

Dual-mode (light/dark) CRM dashboard with teal accent for sales actions, semantic task state colors (success/warning/destructive), and sidebar-driven navigation. Data-first hierarchy.

## Color Palette

| Token              | OKLCH          | Role                              |
| ------------------ | -------------- | --------------------------------- |
| background         | 0.98 0.008 230 | Light: Off-white canvas           |
| background (dark)  | 0.145 0.014 260| Dark: Deep charcoal               |
| foreground         | 0.18 0.015 230 | Light: Near-black text            |
| foreground (dark)  | 0.95 0.01 260  | Dark: Bright text                 |
| primary            | 0.42 0.14 240  | Deep ocean blue (light/dark CTAs) |
| primary (dark)     | 0.75 0.15 190  | Cyan accent (dark mode)           |
| accent             | 0.6 0.15 170   | Teal secondary action             |
| muted              | 0.94 0.01 230  | Light: Inactive UI                |
| muted (dark)       | 0.22 0.02 260  | Dark: Inactive UI                 |
| success            | 0.6 0.16 150   | Green task completion             |
| warning            | 0.72 0.15 85   | Amber task alerts                 |
| destructive        | 0.55 0.22 25   | Red danger/close actions          |

## Typography

- Display: Space Grotesk — Bold hero text, pipeline stage labels, section headings
- Body: General Sans — UI labels, content text, list items
- Mono: JetBrains Mono — Code snippets, timestamps, activity log details
- Scale: `text-3xl font-bold tracking-tight` (headings), `text-sm font-semibold` (labels), `text-base` (body)

## Elevation & Depth

Layered card system: `bg-background` (main) → `bg-card shadow-subtle` (content sections) → `bg-popover shadow-elevated` (modals/dropdowns). No gradients; depth via contrast and subtle shadows only.

## Structural Zones

| Zone      | Background         | Border               | Notes                                    |
| --------- | ------------------ | -------------------- | ---------------------------------------- |
| Header    | `bg-card border-b`  | `border-border`      | Sticky top nav with profile + theme      |
| Sidebar   | `bg-sidebar`        | `border-sidebar-border` | Left navigation, dashboard sections      |
| Content   | `bg-background`    | —                    | Main feed/list/dashboard area            |
| Cards     | `bg-card`          | `border-border`      | Lead/task cards with shadow-subtle      |
| Footer    | `bg-muted/10 border-t` | `border-border`   | Activity log section (optional)          |

## Spacing & Rhythm

12px/16px/24px/32px grid. Content sections separated by 32px vertical gaps. Card internal padding 16px–20px. Dashboard panels (pipeline stages) in grid with 16px gaps. Compact list items (32px height). Generous top/bottom margins on headings.

## Component Patterns

- Buttons: `bg-primary text-primary-foreground rounded-lg`, hover `opacity-90`
- Cards: `bg-card border border-border rounded-lg shadow-subtle`, hover `shadow-elevated transition-smooth`
- Badges: Round-pill `rounded-full px-3 py-1 text-sm` with semantic color (`bg-success`, `bg-warning`, `bg-destructive`)
- Links: `text-primary underline hover:no-underline transition-smooth`

## Motion

- Entrance: Opacity fade-in 200ms cubic-bezier(0.4, 0, 0.2, 1) on route load
- Hover: `transition-smooth` on all interactive elements
- Decorative: Activity feed slide-in animation (optional polish)

## Constraints

- No full-page gradients or glassmorphism
- No more than 3 colors per semantic group (primary/secondary/accent)
- Accessibility: All text meets AA+ contrast (L diff ≥ 0.7)
- Mobile-first responsive: 1 column (mobile) → 2 columns (tablet) → dashboard grid (desktop)

## Signature Detail

Cool ocean-blue primary on professional neutrals — unconventional for enterprise CRM (avoids corporate navy cliché), signals modern SaaS confidence.
