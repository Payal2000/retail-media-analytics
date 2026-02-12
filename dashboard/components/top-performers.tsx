'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Award, DollarSign } from 'lucide-react';
import { cn, formatCurrency, formatNumber } from '@/lib/utils';

interface Performer {
  id: string;
  name: string;
  value: number;
  subtitle?: string;
  trend?: number;
  rank: number;
}

interface TopPerformersProps {
  data: Performer[];
  title: string;
  type: 'campaigns' | 'products' | 'advertisers';
  valueFormatter?: (value: number) => string;
}

export function TopPerformers({ data, title, type, valueFormatter = formatCurrency }: TopPerformersProps) {
  const getRankColor = (rank: number) => {
    if (rank === 1) return 'from-amber-500 to-yellow-500';
    if (rank === 2) return 'from-slate-400 to-slate-500';
    if (rank === 3) return 'from-orange-600 to-orange-700';
    return 'from-slate-600 to-slate-700';
  };

  const getRankIcon = (rank: number) => {
    if (rank <= 3) return <Award className="h-4 w-4" />;
    return <span className="font-mono text-xs">{rank}</span>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5 }}
    >
      <Card className="border-slate-700/50">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.map((performer, index) => (
              <motion.div
                key={performer.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                className={cn(
                  "group relative flex items-center gap-4 p-4 rounded-lg",
                  "bg-slate-800/30 hover:bg-slate-800/60 transition-all duration-300",
                  "border border-slate-700/50 hover:border-cyan-500/30",
                  performer.rank <= 3 && "hover:shadow-lg"
                )}
              >
                {/* Rank Badge */}
                <div className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
                  "bg-gradient-to-br shadow-lg",
                  getRankColor(performer.rank),
                  performer.rank <= 3 ? "text-slate-900" : "text-slate-300"
                )}>
                  {getRankIcon(performer.rank)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-50 truncate mb-1">
                    {performer.name}
                  </p>
                  {performer.subtitle && (
                    <p className="text-xs text-slate-400 truncate">{performer.subtitle}</p>
                  )}
                </div>

                {/* Value */}
                <div className="text-right">
                  <p className="font-mono font-bold text-lg text-cyan-400">
                    {valueFormatter(performer.value)}
                  </p>
                  {performer.trend !== undefined && (
                    <p className={cn(
                      "text-xs font-medium flex items-center gap-1 justify-end",
                      performer.trend >= 0 ? "text-green-400" : "text-red-400"
                    )}>
                      <span>{performer.trend >= 0 ? '↑' : '↓'}</span>
                      <span>{Math.abs(performer.trend).toFixed(1)}%</span>
                    </p>
                  )}
                </div>

                {/* Hover Effect - Animated Border */}
                <motion.div
                  className="absolute inset-0 rounded-lg border-2 border-cyan-500/0 group-hover:border-cyan-500/30"
                  initial={false}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            ))}
          </div>

          {/* View All Button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className={cn(
              "w-full mt-4 py-2 rounded-lg",
              "bg-slate-800/50 hover:bg-slate-700/50",
              "border border-slate-700 hover:border-cyan-500/50",
              "text-sm text-slate-300 hover:text-cyan-400",
              "transition-all duration-300"
            )}
          >
            View All {type.charAt(0).toUpperCase() + type.slice(1)}
          </motion.button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
