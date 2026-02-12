'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Eye, MousePointer, ShoppingCart, DollarSign, TrendingUp,
  Percent, Target, Activity, BarChart3
} from 'lucide-react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { MetricCard } from '@/components/metric-card';
import { PerformanceChart } from '@/components/performance-chart';
import { BreakdownChart } from '@/components/breakdown-chart';
import { TopPerformers } from '@/components/top-performers';
import { LiveStream } from '@/components/live-stream';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [performance, setPerformance] = useState<any[]>([]);
  const [deviceBreakdown, setDeviceBreakdown] = useState<any[]>([]);
  const [placementBreakdown, setPlacementBreakdown] = useState<any[]>([]);
  const [topCampaigns, setTopCampaigns] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [topAdvertisers, setTopAdvertisers] = useState<any[]>([]);
  const [liveEvents, setLiveEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Fetch all data
  const fetchData = async () => {
    try {
      const [
        metricsRes,
        performanceRes,
        deviceRes,
        placementRes,
        campaignsRes,
        productsRes,
        advertisersRes,
        eventsRes,
      ] = await Promise.all([
        fetch('/api/metrics?days=7'),
        fetch('/api/performance?days=30'),
        fetch('/api/breakdown?type=device&days=7'),
        fetch('/api/breakdown?type=placement&days=7'),
        fetch('/api/top-performers?type=campaigns&limit=10'),
        fetch('/api/top-performers?type=products&limit=10'),
        fetch('/api/top-performers?type=advertisers&limit=10'),
        fetch('/api/live-events?limit=50'),
      ]);

      const [
        metricsData,
        performanceData,
        deviceData,
        placementData,
        campaignsData,
        productsData,
        advertisersData,
        eventsData,
      ] = await Promise.all([
        metricsRes.json(),
        performanceRes.json(),
        deviceRes.json(),
        placementRes.json(),
        campaignsRes.json(),
        productsRes.json(),
        advertisersRes.json(),
        eventsRes.json(),
      ]);

      setMetrics(metricsData);
      setPerformance(performanceData);
      setDeviceBreakdown(deviceData);
      setPlacementBreakdown(placementData);
      setTopCampaigns(campaignsData);
      setTopProducts(productsData);
      setTopAdvertisers(advertisersData);
      setLiveEvents(eventsData);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Check demo mode on client side only to avoid hydration mismatch
    setIsDemoMode(process.env.DEMO_MODE === 'true');
  }, []);

  if (isLoading) {
    return (
      <SidebarInset>
        <div className="flex h-screen items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.div
              className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <p className="text-muted-foreground">Loading analytics...</p>
          </motion.div>
        </div>
      </SidebarInset>
    );
  }

  // Transform data for charts
  const chartData = performance.slice(0, 30).reverse().map(item => ({
    date: item.event_date,
    impressions: item.total_impressions,
    clicks: item.total_clicks,
    conversions: item.total_conversions,
    revenue: item.total_revenue,
    spend: item.total_spend,
  }));

  const deviceChartData = deviceBreakdown.map(item => ({
    name: item.device_type,
    value: item.impressions,
    percentage: (item.impressions / deviceBreakdown.reduce((sum, d) => sum + d.impressions, 0)) * 100,
  }));

  const placementChartData = placementBreakdown.map(item => ({
    name: item.placement,
    value: item.impressions,
    percentage: (item.impressions / placementBreakdown.reduce((sum, p) => sum + p.impressions, 0)) * 100,
  }));

  const campaignPerformers = topCampaigns.map((item, idx) => ({
    id: item.id,
    name: item.name,
    value: item.metric_value,
    subtitle: `${formatNumber(item.conversions)} conversions`,
    rank: idx + 1,
  }));

  const productPerformers = topProducts.map((item, idx) => ({
    id: item.id,
    name: item.name,
    value: item.metric_value,
    subtitle: `${formatNumber(item.impressions)} impressions`,
    rank: idx + 1,
  }));

  const advertiserPerformers = topAdvertisers.map((item, idx) => ({
    id: item.id,
    name: item.name,
    value: item.metric_value,
    subtitle: `ROAS: ${item.roas?.toFixed(2) || 'N/A'}`,
    rank: idx + 1,
  }));

  const liveEventData = liveEvents.map(event => ({
    id: event.timestamp + Math.random(),
    timestamp: event.timestamp,
    type: event.event_type,
    campaign: event.campaign_name || 'Unknown',
    product: event.product_name || 'Unknown',
    device: event.device_type,
    amount: event.amount,
  }));

  return (
    <SidebarInset>
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b border-border/50 bg-background/80 backdrop-blur-xl px-4">
        <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-primary transition-colors" />
        <Separator orientation="vertical" className="mr-2 h-6 bg-border/50" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/" className="text-muted-foreground hover:text-primary">
                Retail Media
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block text-muted-foreground/50" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-foreground">Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          {isDemoMode && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-sm shadow-emerald-500/10">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
              <span className="text-xs text-emerald-300 font-medium">Demo Mode</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 shadow-sm shadow-violet-500/10">
            <Activity className="h-3 w-3 text-violet-300" />
            <span className="text-xs text-violet-300 font-medium">Real-time</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gradient flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30">
                <BarChart3 className="h-6 w-6 text-violet-300" />
              </div>
              Analytics Overview
            </h1>
            <p className="text-sm text-muted-foreground mt-2 ml-14">
              Monitor campaign performance and advertising metrics in real-time
            </p>
          </div>
        </motion.div>

        {/* Key Metrics Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Impressions"
            value={formatNumber(metrics?.total_impressions || 0)}
            icon={Eye}
            index={0}
            glowColor="blue"
          />
          <MetricCard
            title="Total Clicks"
            value={formatNumber(metrics?.total_clicks || 0)}
            subtitle={`CTR: ${formatPercent(metrics?.ctr || 0)}`}
            icon={MousePointer}
            index={1}
            glowColor="cyan"
          />
          <MetricCard
            title="Conversions"
            value={formatNumber(metrics?.total_conversions || 0)}
            subtitle={`CVR: ${formatPercent(metrics?.cvr || 0)}`}
            icon={ShoppingCart}
            index={2}
            glowColor="green"
          />
          <MetricCard
            title="ROAS"
            value={metrics?.roas?.toFixed(2) || '0.00'}
            subtitle="Return on Ad Spend"
            icon={TrendingUp}
            index={3}
            glowColor="amber"
          />
        </div>

        {/* Financial Metrics */}
        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard
            title="Total Revenue"
            value={formatCurrency(metrics?.total_revenue || 0)}
            icon={DollarSign}
            index={4}
            glowColor="green"
          />
          <MetricCard
            title="Total Spend"
            value={formatCurrency(metrics?.total_spend || 0)}
            icon={Target}
            index={5}
            glowColor="amber"
          />
          <MetricCard
            title="Avg CPC"
            value={formatCurrency(metrics?.avg_cpc || 0)}
            subtitle={`CPM: ${formatCurrency(metrics?.cpm || 0)} | CPA: ${formatCurrency(metrics?.cpa || 0)}`}
            icon={Percent}
            index={6}
            glowColor="cyan"
          />
        </div>

        {/* Performance Charts */}
        <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
          <CardHeader>
            <CardTitle className="text-foreground">Performance Trends</CardTitle>
            <CardDescription className="text-muted-foreground">
              Revenue, spend, and conversion metrics over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="revenue" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="revenue">Revenue & Spend</TabsTrigger>
                <TabsTrigger value="funnel">Funnel Metrics</TabsTrigger>
              </TabsList>
              <TabsContent value="revenue">
                <PerformanceChart
                  data={chartData}
                  title="Revenue vs Spend Over Time"
                  type="area"
                />
              </TabsContent>
              <TabsContent value="funnel">
                <PerformanceChart
                  data={chartData}
                  title="Conversion Funnel Metrics"
                  type="line"
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Breakdown Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
            <CardHeader>
              <CardTitle className="text-foreground">Device Performance</CardTitle>
              <CardDescription className="text-muted-foreground">
                Impressions by device type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BreakdownChart
                data={deviceChartData}
                title="Performance by Device"
                type="bar"
              />
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
            <CardHeader>
              <CardTitle className="text-foreground">Placement Performance</CardTitle>
              <CardDescription className="text-muted-foreground">
                Impressions by placement location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BreakdownChart
                data={placementChartData}
                title="Performance by Placement"
                type="bar"
              />
            </CardContent>
          </Card>
        </div>

        {/* Top Performers and Live Stream */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
            <CardHeader>
              <CardTitle className="text-foreground">Top Campaigns</CardTitle>
              <CardDescription className="text-muted-foreground">
                Best performing campaigns by revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TopPerformers
                data={campaignPerformers}
                title=""
                type="campaigns"
                valueFormatter={(val) => formatCurrency(val)}
              />
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
            <CardHeader>
              <CardTitle className="text-foreground">Top Products</CardTitle>
              <CardDescription className="text-muted-foreground">
                Best performing products by revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TopPerformers
                data={productPerformers}
                title=""
                type="products"
                valueFormatter={(val) => formatCurrency(val)}
              />
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50 backdrop-blur shadow-lg shadow-violet-500/5">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Activity className="h-4 w-4 text-violet-400 animate-pulse" />
                Live Event Stream
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Real-time advertising events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LiveStream events={liveEventData} />
            </CardContent>
          </Card>
        </div>
      </div>
    </SidebarInset>
  );
}
