import { NextResponse } from 'next/server';
import { getCampaignPerformance } from '@/lib/bigquery';
import { generateDemoCampaignPerformance } from '@/lib/demo-data';

const DEMO_MODE = process.env.DEMO_MODE === 'true';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    // Use demo data if in demo mode
    if (DEMO_MODE) {
      const performance = generateDemoCampaignPerformance(days);
      return NextResponse.json(performance);
    }

    const performance = await getCampaignPerformance(days);

    return NextResponse.json(performance);
  } catch (error) {
    console.error('Error fetching performance data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch performance data' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
