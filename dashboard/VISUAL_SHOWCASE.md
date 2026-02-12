# Dashboard Visual Design Showcase

## Design System: "Financial Terminal Noir"

A sophisticated, high-contrast dark theme that combines the precision of financial terminals with modern web aesthetics.

## Color Palette

### Primary Colors
```
Background:     #020617 (slate-950)
Card Surface:   #0f172a (slate-900) with 50% opacity + backdrop blur
Border:         #1e293b (slate-800)
Text Primary:   #f8fafc (slate-50)
Text Secondary: #94a3b8 (slate-400)
```

### Accent Colors
```
Cyan (Primary):     #06b6d4 - Charts, links, highlights
Green (Positive):   #22c55e - Conversions, positive trends
Amber (Warning):    #f59e0b - Spend, alerts
Blue (Info):        #3b82f6 - Impressions
Purple (Secondary): #8b5cf6 - Clicks
```

### Gradients
```
Cyan Gradient:   from-cyan-400 to-blue-500
Green Gradient:  from-green-400 to-emerald-500
Amber Gradient:  from-amber-500 to-yellow-500
```

## Typography

### Font Families
```
Display/UI:  Plus Jakarta Sans (300, 400, 500, 600, 700)
Monospace:   IBM Plex Mono (400, 500, 600, 700)
```

### Type Scale
```
Hero Title:     4xl-5xl (36-48px) - Dashboard title
Card Title:     xl-2xl (20-24px) - Section headers
Metric Value:   4xl (36px) - Large numbers
Body:           sm-base (14-16px) - Regular text
Caption:        xs (12px) - Subtitles, timestamps
```

### Usage
```
Hero:       Plus Jakarta Sans Bold + Gradient
Numbers:    IBM Plex Mono Bold
Labels:     Plus Jakarta Sans Medium
Body:       Plus Jakarta Sans Regular
```

## Component Anatomy

### Metric Card Structure
```
┌─────────────────────────────────────────┐
│ LABEL (uppercase, slate-400, tracking-wider)
│                                         │
│ 1.2M              [ICON]                │
│ (mono, 4xl)       (cyan-400, rotating)  │
│                                         │
│ Subtitle (xs, slate-500)                │
│                                         │
│ [+12.3%] Trend Badge                    │
│ (green bg, rounded)                     │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ (animated cyan border)                  │
└─────────────────────────────────────────┘
```

### Chart Design
```
┌─────────────────────────────────────────┐
│ Title                        [● Live]   │
│ ─────────────────────────────────────── │
│                                         │
│    ╱╲                                   │
│   ╱  ╲        ╱╲                       │
│  ╱    ╲      ╱  ╲      ╱╲             │
│ ╱      ╲    ╱    ╲    ╱  ╲            │
│         ╲  ╱      ╲  ╱    ╲           │
│          ╲╱        ╲╱      ╲          │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ Jan 01  Jan 08  Jan 15  Jan 22         │
│                                         │
│ ● Revenue  ● Spend                      │
└─────────────────────────────────────────┘
```

### Top Performer Card
```
┌─────────────────────────────────────────┐
│ [🥇] Campaign Name         $125,000.00  │
│      1,234 conversions            ↑ 8%  │
│ ──────────────────────────────────────  │
│ [🥈] Second Place          $98,500.00   │
│      987 conversions             ↑ 12%  │
│ ──────────────────────────────────────  │
│ [🥉] Third Place           $75,200.00   │
│      756 conversions              ↑ 5%  │
└─────────────────────────────────────────┘
```

### Live Event Stream
```
┌─────────────────────────────────────────┐
│ Live Event Stream    [● Live] [Pause]   │
│ ─────────────────────────────────────── │
│                                         │
│ [🛒] Conversion              14:32:15   │
│     Campaign: Holiday Sale 2024         │
│     Product: Wireless Headphones        │
│     [mobile] $89.99                     │
│ ─────────────────────────────────────── │
│ [🖱️] Click                   14:32:14   │
│     Campaign: Spring Fashion            │
│     Product: Running Shoes              │
│     [desktop] $3.50                     │
│ ─────────────────────────────────────── │
│ [👁️] Impression              14:32:13   │
│     Campaign: Electronics Deal          │
│     Product: Smart TV                   │
│     [tablet] $0.25                      │
└─────────────────────────────────────────┘
```

## Animation Patterns

### Entrance Animations (Framer Motion)
```typescript
// Staggered card reveal
{
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: index * 0.1 }
}

// Icon rotation
{
  initial: { scale: 0, rotate: -180 },
  animate: { scale: 1, rotate: 0 },
  transition: { duration: 0.5, type: "spring" }
}

// Bottom border reveal
{
  initial: { width: 0 },
  animate: { width: "100%" },
  transition: { duration: 0.8, delay: index * 0.1 + 0.4 }
}
```

### Hover Effects
```typescript
// Card hover
group hover:scale-[1.02]
hover:border-cyan-500/30
hover:shadow-lg

// Button hover
hover:bg-slate-700/50
hover:text-cyan-400
transition-all duration-300
```

### Loading States
```typescript
// Spinner
animate={{ rotate: 360 }}
transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}

// Pulse
animate={{ scale: [1, 1.2, 1] }}
transition={{ duration: 2, repeat: Infinity }}
```

## Responsive Breakpoints

### Mobile (< 768px)
- Single column layout
- Stacked metric cards
- Full-width charts
- Simplified navigation
- Touch-friendly targets (44px min)

### Tablet (768px - 1024px)
- 2-column metric grid
- Side-by-side charts
- Collapsible sections
- Optimized spacing

### Desktop (> 1024px)
- 4-column metric grid
- 3-column performers layout
- Multi-chart views
- Expanded spacing
- Hover interactions

## Glassmorphism Effects

### Card Backdrop
```css
background: rgba(15, 23, 42, 0.5);
backdrop-filter: blur(12px);
border: 1px solid rgba(30, 41, 59, 0.5);
box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
```

### Tooltip Style
```css
background: rgba(15, 23, 42, 0.95);
backdrop-filter: blur(8px);
border: 1px solid rgba(6, 182, 212, 0.3);
box-shadow: 0 4px 16px rgba(6, 182, 212, 0.2);
```

## Shadow System

### Elevation Levels
```
Level 1 (Cards):    0 4px 12px rgba(0, 0, 0, 0.2)
Level 2 (Hover):    0 8px 24px rgba(0, 0, 0, 0.3)
Level 3 (Modal):    0 16px 48px rgba(0, 0, 0, 0.4)
Glow (Cyan):        0 0 20px rgba(6, 182, 212, 0.3)
```

## Icon System (Lucide React)

### Metric Icons
- Eye: Impressions
- MousePointer: Clicks
- ShoppingCart: Conversions
- DollarSign: Revenue/Financial
- TrendingUp: ROAS/Growth
- Percent: Rates (CTR, CVR)
- Target: Ad Spend

### Status Icons
- Activity: Live/Active
- Award: Top Performer
- AlertCircle: Warning
- CheckCircle: Success
- XCircle: Error

## Accessibility Features

### Color Contrast
- All text meets WCAG AA standards (4.5:1 minimum)
- Important actions have 7:1 contrast
- Focus indicators visible on all interactive elements

### Interactive Elements
- Minimum touch target: 44x44px
- Keyboard navigation supported
- Focus visible on tab navigation
- Screen reader labels on icons

### Motion
- Respects prefers-reduced-motion
- No essential info conveyed only through animation
- Animations can be paused (live stream)

## Best Practices

### Do's ✅
- Use glassmorphic cards for depth
- Animate entrances with stagger
- Show live indicators on real-time data
- Use monospace for numbers
- Add subtle hover effects
- Maintain consistent spacing (4px grid)

### Don'ts ❌
- Don't use pure white backgrounds
- Avoid flat, borderless cards
- Don't animate everything (be selective)
- Avoid small font sizes below 12px
- Don't overcrowd with too many colors
- Avoid jarring transitions

## Component Showcase

### Metric Card Variants

**Impression Card**
- Icon: Eye
- Color: Blue (#3b82f6)
- Use: Volume metrics

**Click Card**
- Icon: MousePointer
- Color: Cyan (#06b6d4)
- Use: Engagement metrics

**Conversion Card**
- Icon: ShoppingCart
- Color: Green (#22c55e)
- Use: Success metrics

**Financial Card**
- Icon: DollarSign
- Color: Amber (#f59e0b)
- Use: Revenue/Spend

### Chart Variants

**Area Chart**
- Use: Revenue vs Spend
- Colors: Cyan (revenue), Amber (spend)
- Gradient fill with opacity

**Line Chart**
- Use: Funnel metrics
- Colors: Purple (impressions), Green (clicks), Cyan (conversions)
- No fill, stroke only

**Bar Chart**
- Use: Categorical breakdowns
- Colors: Multi-color (COLORS array)
- Rounded corners

## Implementation Notes

### Performance
- Framer Motion uses GPU acceleration
- Charts use SVG rendering
- Backdrop blur can be heavy (use sparingly)
- Debounce scroll events

### Browser Support
- Modern evergreen browsers
- Backdrop blur fallback: solid background
- CSS Grid with fallback
- Flexbox for older support

### Dark Mode Only
This design is dark-mode exclusive. Light mode not recommended as it loses the "terminal" aesthetic.

---

**Design Philosophy**: Precision meets personality. Every pixel intentional. Every animation purposeful.
