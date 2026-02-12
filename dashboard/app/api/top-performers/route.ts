import { NextResponse } from 'next/server';
import { getTopCampaigns, getTopProducts, getTopAdvertisers } from '@/lib/bigquery';
import { generateDemoTopCampaigns, generateDemoTopProducts, generateDemoTopAdvertisers } from '@/lib/demo-data';

const DEMO_MODE = process.env.DEMO_MODE === 'true';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'campaigns';
    const limit = parseInt(searchParams.get('limit') || '10');
    const days = parseInt(searchParams.get('days') || '7');

    // Use demo data if in demo mode
    if (DEMO_MODE) {
      let data;
      switch (type) {
        case 'campaigns':
          data = generateDemoTopCampaigns(limit);
          break;
        case 'products':
          data = generateDemoTopProducts(limit);
          break;
        case 'advertisers':
          data = generateDemoTopAdvertisers(limit);
          break;
        default:
          return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
      }
      return NextResponse.json(data);
    }

    let data;
    switch (type) {
      case 'campaigns':
        data = await getTopCampaigns(limit, days);
        break;
      case 'products':
        data = await getTopProducts(limit, days);
        break;
      case 'advertisers':
        data = await getTopAdvertisers(limit);
        break;
      default:
        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching top performers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch top performers' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
