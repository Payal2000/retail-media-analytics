# Deploying Retail Media Dashboard to Vercel

This guide will help you deploy the retail media analytics dashboard to Vercel.

## Prerequisites

1. A [Vercel account](https://vercel.com/signup) (free tier works great)
2. [Vercel CLI](https://vercel.com/cli) installed (optional but recommended)
3. Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Options

### Option 1: Deploy via Vercel Dashboard (Recommended for First-Time)

1. **Push your code to Git**
   ```bash
   cd /Users/payal/Downloads/files/retail-media-analytics/dashboard
   git init
   git add .
   git commit -m "Initial commit - Retail Media Dashboard"
   ```

2. **Create a new repository on GitHub**
   - Go to [github.com/new](https://github.com/new)
   - Create a new repository (e.g., `retail-media-dashboard`)
   - Push your code:
     ```bash
     git remote add origin https://github.com/YOUR_USERNAME/retail-media-dashboard.git
     git branch -M main
     git push -u origin main
     ```

3. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Project"
   - Select your repository
   - Configure project settings:
     - **Framework Preset**: Next.js
     - **Root Directory**: `./` (or leave blank if repo is just the dashboard)
     - **Build Command**: `npm run build` (auto-detected)
     - **Output Directory**: `.next` (auto-detected)

4. **Set Environment Variables**

   Add these in the Vercel project settings:

   | Key | Value | Description |
   |-----|-------|-------------|
   | `DEMO_MODE` | `true` | Enables demo mode with mock data |
   | `NEXT_PUBLIC_REFRESH_INTERVAL` | `30000` | Dashboard refresh interval (30s) |

   **Optional** (only if connecting to real BigQuery):
   | Key | Value | Description |
   |-----|-------|-------------|
   | `DEMO_MODE` | `false` | Disable demo mode |
   | `GCP_PROJECT_ID` | `your-project-id` | Your GCP project ID |
   | `BQ_DATASET_MARTS` | `retail_media_marts` | BigQuery marts dataset |
   | `BQ_DATASET_RAW` | `retail_media_raw` | BigQuery raw dataset |
   | `GOOGLE_APPLICATION_CREDENTIALS` | `<JSON content>` | Service account JSON (see below) |

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete (~2-3 minutes)
   - Your dashboard will be live at `https://your-project.vercel.app`

---

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from dashboard directory**
   ```bash
   cd /Users/payal/Downloads/files/retail-media-analytics/dashboard
   vercel
   ```

4. **Follow the prompts**
   - Set up and deploy: `Y`
   - Scope: Select your account
   - Link to existing project: `N` (first time)
   - Project name: `retail-media-dashboard`
   - Directory: `./`
   - Override settings: `N`

5. **Set environment variables**
   ```bash
   vercel env add DEMO_MODE
   # Enter: true

   vercel env add NEXT_PUBLIC_REFRESH_INTERVAL
   # Enter: 30000
   ```

6. **Deploy to production**
   ```bash
   vercel --prod
   ```

---

## BigQuery Integration (Production Mode)

If you want to connect to real BigQuery data instead of demo mode:

### 1. Create GCP Service Account

```bash
# Create service account
gcloud iam service-accounts create vercel-dashboard \
    --display-name="Vercel Dashboard Service Account"

# Grant BigQuery read permissions
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
    --member="serviceAccount:vercel-dashboard@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/bigquery.dataViewer"

# Create key
gcloud iam service-accounts keys create vercel-sa-key.json \
    --iam-account=vercel-dashboard@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

### 2. Add Service Account to Vercel

In Vercel project settings → Environment Variables:

1. Set `DEMO_MODE` to `false`
2. Add `GOOGLE_APPLICATION_CREDENTIALS` with the **entire JSON content** of your service account key:
   ```json
   {
     "type": "service_account",
     "project_id": "your-project",
     "private_key_id": "...",
     "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
     "client_email": "vercel-dashboard@your-project.iam.gserviceaccount.com",
     ...
   }
   ```

3. Add other environment variables:
   - `GCP_PROJECT_ID`: Your GCP project ID
   - `BQ_DATASET_MARTS`: `retail_media_marts`
   - `BQ_DATASET_RAW`: `retail_media_raw`

---

## Custom Domain (Optional)

1. Go to your Vercel project → Settings → Domains
2. Add your custom domain (e.g., `analytics.yourcompany.com`)
3. Configure DNS records as instructed by Vercel
4. SSL certificate is automatically provisioned

---

## Continuous Deployment

Once deployed, Vercel automatically:
- Deploys production on pushes to `main` branch
- Creates preview deployments for pull requests
- Runs builds and deploys in ~2-3 minutes

### Trigger Manual Redeploy

Via CLI:
```bash
vercel --prod
```

Via Dashboard:
- Go to Deployments tab
- Click "..." on latest deployment
- Select "Redeploy"

---

## Monitoring & Logs

### View Logs
```bash
vercel logs [deployment-url]
```

Or in the Vercel Dashboard:
- Go to your project
- Click on a deployment
- View "Build Logs" or "Function Logs"

### Analytics

Vercel provides built-in analytics:
- Go to your project → Analytics
- View page views, performance metrics, etc.

---

## Troubleshooting

### Build Fails

Check build logs for errors. Common issues:
- Missing environment variables
- TypeScript errors
- Missing dependencies

### Demo Mode Not Working

Ensure `DEMO_MODE=true` is set in environment variables.

### BigQuery Connection Fails

1. Verify service account has `bigquery.dataViewer` role
2. Check `GOOGLE_APPLICATION_CREDENTIALS` JSON is valid
3. Ensure datasets exist in BigQuery

### CSS Not Loading

- Clear browser cache
- Check build logs for PostCSS/Tailwind errors
- Verify `postcss.config.cjs` is present

---

## Performance Optimization

The dashboard is already optimized for Vercel:
- Next.js 14 with App Router
- Automatic code splitting
- Image optimization
- Edge caching
- Serverless API routes

### Recommended Settings

In `vercel.json`:
```json
{
  "regions": ["iad1"]
}
```

Change region based on your users:
- `iad1` - US East (Washington, D.C.)
- `sfo1` - US West (San Francisco)
- `lhr1` - Europe (London)
- `hnd1` - Asia (Tokyo)

---

## Support

For issues:
- Check [Vercel Documentation](https://vercel.com/docs)
- Review [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- Inspect browser console and network tab
- Check Vercel function logs

---

## Cost

**Free Tier Includes:**
- 100 GB bandwidth/month
- Unlimited deployments
- Automatic SSL
- Preview deployments
- Analytics

Perfect for dashboards and internal tools!
