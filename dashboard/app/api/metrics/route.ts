import { NextResponse } from 'next/server';
import { getMetricsSummary } from '@/lib/bigquery';
import { generateDemoMetrics } from '@/lib/demo-data';

const DEMO_MODE = process.env.DEMO_MODE === 'true';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '7');

    // Use demo data if in demo mode
    if (DEMO_MODE) {
      const metrics = generateDemoMetrics();
      return NextResponse.json(metrics);
    }

    const metrics = await getMetricsSummary(days);

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
