# Retail Media Analytics Dashboard

A stunning, real-time analytics dashboard for monitoring retail media advertising performance. Built with Next.js 14, Tailwind CSS, Framer Motion, and shadcn/ui.

![Dashboard Preview](https://via.placeholder.com/1200x600/0f172a/06b6d4?text=Retail+Media+Analytics+Dashboard)

## Features

### Real-time Metrics
- **Live Data Updates**: Auto-refreshes every 30 seconds
- **Key Performance Indicators**: Impressions, Clicks, Conversions, ROAS
- **Financial Metrics**: Revenue, Spend, CPC, CPM, CPA
- **Conversion Funnel**: CTR and CVR tracking

### Interactive Visualizations
- **Performance Charts**: Time-series analysis with revenue vs spend
- **Device Breakdown**: Performance segmentation by device type
- **Placement Analysis**: Ad placement effectiveness
- **Top Performers**: Rankings for campaigns, products, and advertisers

### Live Event Stream
- **Real-time Event Feed**: Watch impressions, clicks, and conversions as they happen
- **Event Details**: Campaign, product, device, and value information
- **Pause/Resume Controls**: Control the live stream

### Design Features
- **Financial Terminal Noir Aesthetic**: High-contrast dark theme with vibrant accents
- **Smooth Animations**: Framer Motion micro-interactions and transitions
- **Glassmorphic Cards**: Modern UI with backdrop blur effects
- **Responsive Layout**: Optimized for desktop, tablet, and mobile

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Charts**: Recharts
- **Data Source**: Google BigQuery
- **Fonts**: Plus Jakarta Sans, IBM Plex Mono

## Prerequisites

- Node.js 18+
- Google Cloud Project with BigQuery enabled
- Service account with BigQuery read permissions
- Running retail media analytics pipeline (see parent directory)

## Installation

1. **Install Dependencies**
   ```bash
   cd dashboard
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your configuration:
   ```env
   GCP_PROJECT_ID=your-gcp-project-id
   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json
   BQ_DATASET_MARTS=retail_media_marts
   BQ_DATASET_RAW=retail_media_raw
   ```

3. **Set up Google Cloud Authentication**

   Create a service account with BigQuery Data Viewer role:
   ```bash
   gcloud iam service-accounts create retail-dashboard-reader \
     --display-name="Retail Dashboard Reader"

   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:retail-dashboard-reader@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
     --role="roles/bigquery.dataViewer"

   gcloud iam service-accounts keys create ./credentials.json \
     --iam-account=retail-dashboard-reader@YOUR_PROJECT_ID.iam.gserviceaccount.com
   ```

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Production Build

```bash
npm run build
npm start
```

## Project Structure

```
dashboard/
├── app/
│   ├── api/              # API routes for BigQuery data fetching
│   │   ├── metrics/
│   │   ├── performance/
│   │   ├── breakdown/
│   │   ├── top-performers/
│   │   └── live-events/
│   ├── layout.tsx        # Root layout with fonts
│   ├── page.tsx          # Main dashboard page
│   └── globals.css       # Global styles and animations
├── components/
│   ├── ui/               # shadcn UI components
│   │   ├── card.tsx
│   │   ├── tabs.tsx
│   │   └── separator.tsx
│   ├── metric-card.tsx   # Animated metric cards
│   ├── performance-chart.tsx  # Time-series charts
│   ├── breakdown-chart.tsx    # Device/placement charts
│   ├── top-performers.tsx     # Rankings component
│   └── live-stream.tsx        # Live event feed
├── lib/
│   ├── bigquery.ts       # BigQuery client and queries
│   └── utils.ts          # Utility functions
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## API Routes

### GET `/api/metrics`
Fetch summary metrics for a time period.

**Query Parameters:**
- `days` (optional): Number of days to analyze (default: 7)

**Response:**
```json
{
  "total_impressions": 1000000,
  "total_clicks": 50000,
  "total_conversions": 5000,
  "total_spend": 25000.00,
  "total_revenue": 75000.00,
  "ctr": 5.0,
  "cvr": 10.0,
  "roas": 3.0,
  "avg_cpc": 0.50,
  "cpm": 25.00,
  "cpa": 5.00
}
```

### GET `/api/performance`
Fetch daily campaign performance data.

**Query Parameters:**
- `days` (optional): Number of days to fetch (default: 30)

### GET `/api/breakdown`
Fetch device or placement breakdown.

**Query Parameters:**
- `type`: "device" or "placement"
- `days` (optional): Number of days to analyze (default: 7)

### GET `/api/top-performers`
Fetch top performing campaigns, products, or advertisers.

**Query Parameters:**
- `type`: "campaigns", "products", or "advertisers"
- `limit` (optional): Number of results (default: 10)
- `days` (optional): Time period for campaigns (default: 7)

### GET `/api/live-events`
Fetch recent events from the raw tables.

**Query Parameters:**
- `limit` (optional): Number of events (default: 50)

## Customization

### Colors
Edit the color palette in `tailwind.config.ts` and `app/globals.css`:

```typescript
// Primary accent color (cyan)
'--primary': '188 95% 58%',

// Secondary color
'--secondary': '217.2 32.6% 17.5%',

// Success color (green)
'--accent': '45 93% 58%',
```

### Fonts
Change fonts in `app/layout.tsx`:

```typescript
import { Your_Font, Your_Mono_Font } from "next/font/google";
```

### Refresh Interval
Modify the auto-refresh interval in `app/page.tsx`:

```typescript
// Refresh every 30 seconds (change to desired milliseconds)
const interval = setInterval(fetchData, 30000);
```

## Performance Optimization

- **Server-side Caching**: Add Redis or similar caching layer
- **Query Optimization**: BigQuery queries use partitioning and clustering
- **Incremental Loading**: Consider implementing pagination for large datasets
- **Edge Caching**: Deploy to Vercel Edge for optimal performance

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Troubleshooting

### BigQuery Authentication Errors
- Verify service account has `roles/bigquery.dataViewer` permission
- Ensure `GOOGLE_APPLICATION_CREDENTIALS` path is correct
- Check that the service account key JSON is valid

### No Data Showing
- Confirm the data pipeline is running and populating BigQuery
- Verify dataset names in `.env` match your BigQuery datasets
- Check browser console for API errors

### Slow Performance
- Reduce the number of days in queries
- Implement caching layer
- Optimize BigQuery queries with materialized views

## License

This project is part of the Retail Media Analytics platform.

## Support

For issues or questions, please refer to the main project documentation.
