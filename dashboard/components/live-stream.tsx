'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, MousePointer, ShoppingCart, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';

interface LiveEvent {
  id: string;
  timestamp: string;
  type: 'impression' | 'click' | 'conversion';
  campaign: string;
  product: string;
  device: string;
  amount?: number;
}

interface LiveStreamProps {
  events: LiveEvent[];
}

export function LiveStream({ events: initialEvents }: LiveStreamProps) {
  const [events, setEvents] = useState(initialEvents);
  const [isPaused, setIsPaused] = useState(false);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'impression': return <Eye className="h-4 w-4" />;
      case 'click': return <MousePointer className="h-4 w-4" />;
      case 'conversion': return <ShoppingCart className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'impression': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'click': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'conversion': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
    >
      <Card className="border-slate-700/50 h-[600px] flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-400" />
              Live Event Stream
            </CardTitle>
            <div className="flex items-center gap-3">
              <motion.div
                className="flex items-center gap-2"
                animate={{ opacity: isPaused ? 0.5 : 1 }}
              >
                <motion.div
                  className="w-2 h-2 rounded-full bg-green-400"
                  animate={{
                    scale: isPaused ? 1 : [1, 1.3, 1],
                    opacity: isPaused ? 0.5 : [1, 0.7, 1],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-xs text-slate-400">
                  {isPaused ? 'Paused' : 'Live'}
                </span>
              </motion.div>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="text-xs px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <div className="h-full overflow-y-auto px-6 pb-6 space-y-2">
            <AnimatePresence mode="popLayout">
              {events.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -50, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 50, height: 0 }}
                  transition={{ duration: 0.3 }}
                  layout
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border",
                    "bg-slate-800/30 hover:bg-slate-800/50 transition-colors",
                    "border-slate-700/50"
                  )}
                >
                  {/* Event Type Icon */}
                  <div className={cn(
                    "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border",
                    getEventColor(event.type)
                  )}>
                    {getEventIcon(event.type)}
                  </div>

                  {/* Event Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-50 capitalize">
                        {event.type}
                      </p>
                      <span className="text-xs font-mono text-slate-500 flex-shrink-0">
                        {format(new Date(event.timestamp), 'HH:mm:ss')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mb-1">
                      Campaign: <span className="text-slate-300">{event.campaign}</span>
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      Product: <span className="text-slate-300">{event.product}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-700/50 text-slate-400">
                        {event.device}
                      </span>
                      {event.amount && (
                        <span className="text-xs font-mono text-cyan-400">
                          ${event.amount.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
