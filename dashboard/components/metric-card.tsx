'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  index: number;
  subtitle?: string;
  glowColor?: 'cyan' | 'green' | 'amber' | 'blue';
}

export function MetricCard({
  title,
  value,
  change,
  isPositive,
  icon: Icon,
  index,
  subtitle,
  glowColor = 'cyan',
}: MetricCardProps) {
  const glowClasses = {
    cyan: 'glow-cyan',
    green: 'glow-green',
    amber: 'glow-amber',
    blue: 'glow-cyan',
  };

  const iconColors = {
    cyan: 'text-cyan-400',
    green: 'text-green-400',
    amber: 'text-amber-400',
    blue: 'text-blue-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className={cn(
        "group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]",
        "border-slate-700/50 hover:border-cyan-500/30"
      )}>
        {/* Animated gradient background */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 0%, rgba(6, 182, 212, 0.1), transparent 70%)`,
          }}
        />

        <CardContent className="p-6 relative z-10">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">
                {title}
              </p>
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 + 0.2 }}
                className="font-mono font-bold text-4xl mb-2 text-slate-50"
              >
                {value}
              </motion.div>
              {subtitle && (
                <p className="text-xs text-slate-500 mb-2">{subtitle}</p>
              )}
              {change && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 + 0.3 }}
                  className={cn(
                    "inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded",
                    isPositive
                      ? "text-green-400 bg-green-500/10"
                      : "text-red-400 bg-red-500/10"
                  )}
                >
                  <span>{change}</span>
                  <span className="text-xs text-slate-500">vs last period</span>
                </motion.div>
              )}
            </div>

            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 + 0.15, type: "spring" }}
              className={cn(
                "p-3 rounded-lg bg-slate-800/50 border border-slate-700/50",
                "group-hover:bg-slate-700/50 transition-colors duration-300"
              )}
            >
              <Icon className={cn("h-6 w-6", iconColors[glowColor])} />
            </motion.div>
          </div>

          {/* Animated bottom border */}
          <motion.div
            className={cn("absolute bottom-0 left-0 h-[2px]", `bg-${glowColor}-400`)}
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.8, delay: index * 0.1 + 0.4 }}
            style={{
              background: glowColor === 'cyan' ? 'rgb(6, 182, 212)' :
                          glowColor === 'green' ? 'rgb(34, 197, 94)' :
                          glowColor === 'amber' ? 'rgb(251, 191, 36)' :
                          'rgb(59, 130, 246)'
            }}
          />
        </CardContent>
      </Card>
    </motion.div>
  );
}
