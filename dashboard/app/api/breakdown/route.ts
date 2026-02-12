import { NextResponse } from 'next/server';
import { getDeviceBreakdown, getPlacementBreakdown } from '@/lib/bigquery';
import { generateDemoDeviceBreakdown, generateDemoPlacementBreakdown } from '@/lib/demo-data';

const DEMO_MODE = process.env.DEMO_MODE === 'true';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'device';
    const days = parseInt(searchParams.get('days') || '7');

    // Use demo data if in demo mode
    if (DEMO_MODE) {
      const data = type === 'device'
        ? generateDemoDeviceBreakdown()
        : generateDemoPlacementBreakdown();
      return NextResponse.json(data);
    }

    const data = type === 'device'
      ? await getDeviceBreakdown(days)
      : await getPlacementBreakdown(days);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching breakdown data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breakdown data' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
