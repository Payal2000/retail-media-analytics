# Demo Mode Enabled! 🎉

Your dashboard is now configured to run with **realistic mock data** - no Google Cloud or BigQuery needed!

## What Just Happened

I've added a complete demo mode that generates:
- **7.5M impressions** with realistic CTR (3-8%)
- **Campaign performance** over 30 days with 5 active campaigns
- **Device breakdown** (45% mobile, 35% desktop, 15% tablet, 5% CTV)
- **Placement analysis** across 6 ad placement types
- **Top performers** for campaigns, products, and advertisers
- **Live event stream** with impressions, clicks, and conversions
- **Financial metrics** with realistic ROAS (2-4x)

## How to See the Dashboard

### Step 1: Restart the Development Server

Since you already have it running, stop it (Ctrl+C) and restart:

```bash
cd /Users/payal/Downloads/files/retail-media-analytics/dashboard
npm run dev
```

### Step 2: Refresh Your Browser

Open or refresh: **http://localhost:3000**

You should now see:
✅ No authentication errors
✅ Real-looking data in all metrics
✅ Beautiful animated charts
✅ Live event stream
✅ Top performer rankings

## Demo Data Details

### Metrics Summary
- **Total Impressions**: 5M - 10M
- **Total Clicks**: 150K - 800K (CTR: 3-8%)
- **Conversions**: 7.5K - 120K (CVR: 5-15%)
- **Total Spend**: $50K - $150K
- **Total Revenue**: $150K - $500K
- **ROAS**: 2.0 - 4.0x

### Campaigns
- Holiday Sale 2024
- Spring Fashion Week
- Electronics Deal Days
- Back to School Special
- Summer Clearance
- And 10 more...

### Products
- Wireless Headphones Pro
- Smart TV 55" 4K
- Running Shoes Elite
- And 12 more...

### Advertisers
- TechVenture Inc
- FashionForward LLC
- HomeEssentials Co
- And 7 more...

## Features to Explore

1. **Metric Cards** - Hover over them to see animations
2. **Performance Charts** - Switch between "Revenue & Spend" and "Funnel Metrics" tabs
3. **Device Breakdown** - See which devices perform best
4. **Placement Analysis** - Compare ad placement effectiveness
5. **Top Performers** - Gold, silver, bronze medals for top 3
6. **Live Event Stream** - Watch events flow in real-time (simulated)

## Switching to Real Data

When you're ready to connect to BigQuery:

1. Edit `.env`:
   ```env
   DEMO_MODE=false
   GCP_PROJECT_ID=your-actual-project-id
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/credentials.json
   ```

2. Restart the server

## Customizing Demo Data

Want to change the demo data? Edit [lib/demo-data.ts](lib/demo-data.ts):

- Adjust metrics ranges
- Add more campaign/product names
- Change conversion rates
- Modify device distribution

## Troubleshooting

### Still seeing errors?
- Make sure you stopped and restarted `npm run dev`
- Check that `.env` has `DEMO_MODE=true`
- Clear browser cache and refresh

### Data looks wrong?
- Each page load generates fresh random data
- Refresh to see different values (within realistic ranges)

### Want consistent data?
- Add seeding to the random number generator in `demo-data.ts`

---

**Enjoy exploring your beautiful retail media analytics dashboard!** 🚀
