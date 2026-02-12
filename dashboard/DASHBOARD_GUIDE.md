# Retail Media Analytics Dashboard - Complete Guide

## Overview

A production-grade, real-time analytics dashboard featuring a **"Financial Terminal Noir"** aesthetic - inspired by Bloomberg terminals with a modern twist. Built for monitoring retail media advertising performance with stunning visualizations and smooth animations.

## Visual Design Language

### Aesthetic Concept
- **Dark Slate Foundation**: Deep slate-950 background with subtle noise texture
- **Vibrant Accents**: Electric cyan (#06b6d4) primary, neon green (#22c55e) for positive metrics, amber (#f59e0b) for alerts
- **Glassmorphic UI**: Cards with backdrop blur, subtle borders, and layered shadows
- **Terminal Typography**: IBM Plex Mono for numbers (precision), Plus Jakarta Sans for UI text

### Animation Philosophy
- **Staggered Reveals**: Metric cards animate in sequence with 100ms delays
- **Micro-interactions**: Hover effects, scale transforms, glow effects
- **Live Indicators**: Pulsing dots, rotating loaders, smooth transitions
- **Chart Animations**: Gradients, smooth lines, interactive tooltips

## Component Architecture

### 1. MetricCard Component
**Purpose**: Display KPIs with animated values and trend indicators

**Features**:
- Animated entrance with scale and fade
- Icon rotation on mount
- Hover effects with gradient overlays
- Animated bottom border reveal
- Trend badges with color coding

**Props**:
```typescript
{
  title: string;           // Metric name
  value: string;           // Formatted value
  change?: string;         // Change percentage
  isPositive?: boolean;    // Trend direction
  icon: LucideIcon;        // Icon component
  index: number;           // For stagger delay
  subtitle?: string;       // Additional context
  glowColor?: 'cyan' | 'green' | 'amber' | 'blue';
}
```

### 2. PerformanceChart Component
**Purpose**: Time-series visualization of campaign metrics

**Features**:
- Dual chart types: Area (revenue/spend) and Line (funnel metrics)
- Custom tooltips with glassmorphic design
- Gradient fills with opacity
- Responsive container
- Live indicator badge

**Data Format**:
```typescript
{
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  spend: number;
}[]
```

### 3. BreakdownChart Component
**Purpose**: Categorical analysis (device, placement)

**Features**:
- Bar and Pie chart variants
- Color-coded categories with legend
- Percentage calculations
- Interactive tooltips
- Grid display of breakdown details

### 4. TopPerformers Component
**Purpose**: Rankings for campaigns, products, advertisers

**Features**:
- Medal-style rank badges (gold, silver, bronze)
- Gradient rank indicators
- Hover scale effects
- Trend arrows with percentages
- Animated list reveals

**Rank Colors**:
- 🥇 Rank 1: Gold gradient (amber-500 to yellow-500)
- 🥈 Rank 2: Silver gradient (slate-400 to slate-500)
- 🥉 Rank 3: Bronze gradient (orange-600 to orange-700)
- Others: Slate gradient

### 5. LiveStream Component
**Purpose**: Real-time event feed with pause/resume

**Features**:
- AnimatePresence for smooth entries/exits
- Event type icons (Eye, MousePointer, ShoppingCart)
- Color-coded event types
- Pause/Resume controls
- Scrollable container with custom scrollbar
- Timestamp formatting

**Event Types**:
- 👁️ Impression: Blue accent
- 🖱️ Click: Cyan accent
- 🛒 Conversion: Green accent

## Data Flow

```
BigQuery Tables
    ↓
API Routes (/app/api/*)
    ↓
React State (useState)
    ↓
Components (Props)
    ↓
UI Render
```

### Data Fetching Strategy
1. **Initial Load**: Parallel fetch of all endpoints
2. **Auto-refresh**: 30-second interval (configurable)
3. **Error Handling**: Console errors, graceful fallbacks
4. **Loading States**: Animated spinner during initial load

## API Endpoints

### `/api/metrics?days=7`
Returns summary metrics for time period

### `/api/performance?days=30`
Returns daily campaign performance data

### `/api/breakdown?type=device&days=7`
Returns device or placement breakdown

### `/api/top-performers?type=campaigns&limit=10`
Returns ranked performers by type

### `/api/live-events?limit=50`
Returns recent raw events

## Key Metrics Displayed

### Volume Metrics
- **Total Impressions**: Ad views
- **Total Clicks**: User clicks
- **Total Conversions**: Purchase events

### Rate Metrics
- **CTR** (Click-Through Rate): Clicks / Impressions × 100
- **CVR** (Conversion Rate): Conversions / Clicks × 100
- **ROAS** (Return on Ad Spend): Revenue / Spend

### Financial Metrics
- **Total Revenue**: Conversion value
- **Total Spend**: Ad costs
- **Avg CPC** (Cost Per Click): Spend / Clicks
- **CPM** (Cost Per Mille): Spend / Impressions × 1000
- **CPA** (Cost Per Acquisition): Spend / Conversions

## Responsive Design

### Breakpoints
- **Mobile**: < 768px - Single column layout
- **Tablet**: 768px - 1024px - 2-column grids
- **Desktop**: > 1024px - 3-4 column grids

### Grid Layouts
```
Metrics: 1 col (mobile) → 2 col (tablet) → 4 col (desktop)
Charts: 1 col → 1 col → 2 col
Performers: 1 col → 1 col → 3 col
```

## Performance Optimizations

### Client-side
- **React.memo**: Memoize expensive components
- **useCallback**: Memoize event handlers
- **Lazy Loading**: Code splitting for charts
- **Debouncing**: Window resize handlers

### Server-side
- **Parallel Queries**: All BigQuery calls in Promise.all
- **Query Optimization**: Partitioning, clustering, LIMIT clauses
- **Caching**: Route caching with `force-dynamic`

### Future Optimizations
- Implement Redis caching layer
- Add incremental static regeneration (ISR)
- WebSocket for true real-time updates
- Service worker for offline support

## Customization Guide

### Change Primary Color
1. Update `tailwind.config.ts`:
   ```typescript
   '--primary': '188 95% 58%',  // HSL values
   ```
2. Update gradients in `globals.css`
3. Update glow classes

### Add New Metric Card
```typescript
<MetricCard
  title="Your Metric"
  value={formatNumber(yourValue)}
  icon={YourIcon}
  index={7}  // Next available index
  glowColor="cyan"
/>
```

### Add New Chart
1. Create data transformation in `page.tsx`
2. Add chart component to layout
3. Wire up data props
4. Add to refresh interval

### Modify Refresh Rate
```typescript
// In app/page.tsx
const interval = setInterval(fetchData, 60000); // 60 seconds
```

## Deployment Checklist

### Pre-deployment
- [ ] Update `.env` with production values
- [ ] Test all API endpoints
- [ ] Verify BigQuery permissions
- [ ] Run `npm run build` successfully
- [ ] Test production build locally

### Vercel Deployment
- [ ] Connect GitHub repository
- [ ] Add environment variables in Vercel dashboard
- [ ] Configure build settings (auto-detected)
- [ ] Deploy and verify

### Post-deployment
- [ ] Test all features in production
- [ ] Verify data accuracy
- [ ] Check performance metrics
- [ ] Monitor error logs

## Troubleshooting

### Issue: White screen / No data
**Solution**: Check browser console for errors, verify `.env` configuration

### Issue: BigQuery authentication failed
**Solution**: Verify service account has correct permissions, check credentials path

### Issue: Charts not rendering
**Solution**: Ensure data is in correct format, check for null/undefined values

### Issue: Slow loading
**Solution**: Reduce query time range, implement caching, check network tab

### Issue: Animation stuttering
**Solution**: Reduce animation complexity, check for memory leaks, optimize re-renders

## Development Workflow

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Make Changes**
   - Components auto-reload with Fast Refresh
   - Tailwind classes compile on save

3. **Test Locally**
   - Verify data accuracy
   - Test responsive layouts
   - Check animations

4. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Best Practices

### Code Organization
- Keep components under 300 lines
- Extract repeated logic to utils
- Use TypeScript for type safety
- Document complex logic

### Performance
- Minimize re-renders with React.memo
- Use proper key props in lists
- Debounce expensive operations
- Lazy load heavy components

### Accessibility
- Use semantic HTML
- Add ARIA labels where needed
- Ensure keyboard navigation
- Test with screen readers

### Security
- Never commit `.env` files
- Rotate service account keys regularly
- Use least-privilege IAM roles
- Validate API inputs

## Advanced Features (Future)

### Planned Enhancements
- [ ] Custom date range picker
- [ ] Export to PDF/CSV
- [ ] Email alerts for anomalies
- [ ] Campaign comparison mode
- [ ] Predictive analytics
- [ ] A/B test visualization
- [ ] Multi-advertiser views
- [ ] Mobile app (React Native)

### Technical Debt
- Add comprehensive tests (Jest, React Testing Library)
- Implement error boundaries
- Add performance monitoring (Sentry, New Relic)
- Set up CI/CD pipeline
- Add Storybook for component development

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)
- [shadcn/ui](https://ui.shadcn.com)
- [Recharts](https://recharts.org)
- [BigQuery Documentation](https://cloud.google.com/bigquery/docs)

## Support

For questions or issues:
1. Check this guide
2. Review README.md
3. Check main project documentation
4. Open GitHub issue

---

**Built with ❤️ for retail media analytics professionals**
