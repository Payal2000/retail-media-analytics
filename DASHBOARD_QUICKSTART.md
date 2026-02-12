# Dashboard Quick Start Guide

Get your retail media analytics dashboard running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js (need 18+)
node --version

# Check npm
npm --version

# Check if you're in the right directory
pwd  # Should end with /retail-media-analytics
```

## Step 1: Install Dependencies (1 min)

```bash
cd dashboard
npm install
```

## Step 2: Configure Environment (2 min)

1. **Copy the example env file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` with your details:**
   ```bash
   # Open in your favorite editor
   nano .env
   # or
   code .env
   ```

3. **Required values:**
   ```env
   GCP_PROJECT_ID=your-actual-project-id
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json
   BQ_DATASET_MARTS=retail_media_marts
   BQ_DATASET_RAW=retail_media_raw
   ```

## Step 3: Set Up GCP Service Account (If needed)

If you don't have a service account yet:

```bash
# Set your project
export PROJECT_ID="your-gcp-project-id"
gcloud config set project $PROJECT_ID

# Create service account
gcloud iam service-accounts create retail-dashboard \
  --display-name="Retail Media Dashboard"

# Grant BigQuery permissions
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:retail-dashboard@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/bigquery.dataViewer"

# Create key file
gcloud iam service-accounts keys create ~/retail-dashboard-key.json \
  --iam-account=retail-dashboard@$PROJECT_ID.iam.gserviceaccount.com

# Update your .env with the key path
echo "GOOGLE_APPLICATION_CREDENTIALS=$HOME/retail-dashboard-key.json" >> .env
```

## Step 4: Start the Dashboard (30 sec)

```bash
# Development mode (with hot reload)
npm run dev
```

Open your browser to: **http://localhost:3000**

## Step 5: Verify Everything Works

You should see:
- ✅ Metrics cards with numbers (impressions, clicks, conversions)
- ✅ Charts showing performance over time
- ✅ Device and placement breakdowns
- ✅ Top campaigns/products rankings
- ✅ Live event stream

## Troubleshooting

### "Cannot connect to BigQuery"
**Fix:** Check your service account has the right permissions
```bash
# Verify service account exists
gcloud iam service-accounts list | grep retail-dashboard

# Check IAM policy
gcloud projects get-iam-policy $PROJECT_ID \
  --flatten="bindings[].members" \
  --filter="bindings.members:retail-dashboard@*"
```

### "No data showing"
**Fix:** Make sure your data pipeline is running
```bash
# Check if BigQuery tables exist
bq ls retail_media_marts

# Check if there's data
bq query "SELECT COUNT(*) FROM retail_media_marts.fct_campaign_daily"
```

### "Module not found"
**Fix:** Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

### Build for production:
```bash
npm run build
npm start
```

### Deploy to Vercel (recommended):
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Then redeploy
vercel --prod
```

## What's Next?

1. **Customize the design** - Edit colors in `tailwind.config.ts`
2. **Adjust refresh rate** - Modify interval in `app/page.tsx`
3. **Add new metrics** - Create new `MetricCard` components
4. **Explore the code** - Check `DASHBOARD_GUIDE.md` for details

## Dashboard Features at a Glance

### Real-time Metrics
- 📊 Total Impressions, Clicks, Conversions
- 💰 Revenue, Spend, ROAS
- 📈 CTR, CVR, CPC, CPM, CPA

### Visualizations
- 📉 Time-series performance charts
- 📱 Device type breakdown
- 🎯 Placement analysis
- 🏆 Top campaigns/products/advertisers

### Live Features
- 🔴 Real-time event stream
- 🔄 Auto-refresh every 30 seconds
- ⏸️ Pause/resume controls

### Design Highlights
- 🌙 Dark mode "Financial Terminal" aesthetic
- ✨ Smooth Framer Motion animations
- 🎨 Glassmorphic UI with backdrop blur
- 🎯 Vibrant cyan/green/amber accents

## Performance Tips

1. **Reduce query range** for faster loads:
   ```typescript
   // In app/page.tsx
   fetch('/api/metrics?days=3')  // Instead of 7
   ```

2. **Increase refresh interval** to reduce API calls:
   ```typescript
   const interval = setInterval(fetchData, 60000); // 60 seconds
   ```

3. **Limit event stream** items:
   ```typescript
   fetch('/api/live-events?limit=25')  // Instead of 50
   ```

## Project Structure
```
dashboard/
├── app/
│   ├── api/          # Backend API routes
│   ├── page.tsx      # Main dashboard
│   └── layout.tsx    # App layout
├── components/       # React components
│   ├── ui/          # shadcn components
│   └── *.tsx        # Custom components
├── lib/
│   ├── bigquery.ts  # Database queries
│   └── utils.ts     # Helper functions
└── package.json
```

## Need Help?

- 📖 Read `README.md` for detailed docs
- 📚 Check `DASHBOARD_GUIDE.md` for deep dive
- 🐛 Found a bug? Check the troubleshooting section
- 💡 Want to customize? See the customization guide

## Quick Commands Reference

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm start           # Start production server
npm run lint        # Check code quality

# Deployment
vercel              # Deploy to Vercel
vercel --prod       # Production deployment
```

---

**Enjoy your analytics dashboard! 🚀**
