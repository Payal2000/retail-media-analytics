import { NextResponse } from 'next/server';
import { getLiveEvents } from '@/lib/bigquery';
import { generateDemoLiveEvents } from '@/lib/demo-data';

const DEMO_MODE = process.env.DEMO_MODE === 'true';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    // Use demo data if in demo mode
    if (DEMO_MODE) {
      const events = generateDemoLiveEvents(limit);
      return NextResponse.json(events);
    }

    const events = await getLiveEvents(limit);

    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching live events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch live events' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
