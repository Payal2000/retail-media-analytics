# Authentication Setup Guide

## Current Error
You're seeing authentication errors because the dashboard needs your Google Cloud credentials to access BigQuery.

## Solution: 3 Steps to Fix

### Step 1: Get Your GCP Project ID

Run this command to see your GCP projects:
```bash
gcloud config list project
```

Or list all projects:
```bash
gcloud projects list
```

Copy your project ID (e.g., `my-retail-project-12345`)

### Step 2: Create Service Account & Download Credentials

Run these commands (replace `YOUR_PROJECT_ID` with your actual project ID):

```bash
# Set your project ID
export PROJECT_ID="YOUR_PROJECT_ID"

# Create service account
gcloud iam service-accounts create retail-dashboard \
  --display-name="Retail Media Dashboard" \
  --project=$PROJECT_ID

# Grant BigQuery permissions
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:retail-dashboard@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/bigquery.dataViewer"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:retail-dashboard@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/bigquery.jobUser"

# Download credentials to dashboard directory
cd /Users/payal/Downloads/files/retail-media-analytics/dashboard
gcloud iam service-accounts keys create ./gcp-credentials.json \
  --iam-account=retail-dashboard@$PROJECT_ID.iam.gserviceaccount.com
```

### Step 3: Update .env File

Edit the `.env` file in the dashboard directory:

```bash
# Open in your editor
nano .env
# or
code .env
```

Update these values:
```env
GCP_PROJECT_ID=your-actual-project-id
GOOGLE_APPLICATION_CREDENTIALS=/Users/payal/Downloads/files/retail-media-analytics/dashboard/gcp-credentials.json
BQ_DATASET_MARTS=retail_media_marts
BQ_DATASET_RAW=retail_media_raw
```

### Step 4: Restart the Development Server

Stop the current server (Ctrl+C) and restart:
```bash
npm run dev
```

The errors should be gone and data should load!

## Alternative: Use Default Application Credentials

If you've already authenticated with `gcloud auth application-default login`:

1. Update `.env`:
   ```env
   GCP_PROJECT_ID=your-project-id
   # Leave GOOGLE_APPLICATION_CREDENTIALS commented out or remove it
   BQ_DATASET_MARTS=retail_media_marts
   BQ_DATASET_RAW=retail_media_raw
   ```

2. The BigQuery client will automatically use your default credentials

## Verify Setup

After setup, test the connection:
```bash
# Test BigQuery access
bq query --use_legacy_sql=false \
  "SELECT COUNT(*) as count FROM \`$PROJECT_ID.retail_media_marts.fct_campaign_daily\` LIMIT 1"
```

If this works, your dashboard should work too!

## Troubleshooting

### "Permission denied" errors
- Make sure the service account has `bigquery.dataViewer` and `bigquery.jobUser` roles

### "Dataset not found" errors
- Verify the dataset names in your `.env` match your actual BigQuery datasets
- Run: `bq ls` to see all datasets

### "Invalid credentials" errors
- Check that the path in `GOOGLE_APPLICATION_CREDENTIALS` is correct
- Verify the JSON file exists and is readable

### Still seeing errors?
Check the Next.js terminal output for specific error messages.
