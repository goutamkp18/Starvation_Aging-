import { motion } from 'framer-motion';
import { Timer, Circle } from 'lucide-react';
import { Process, TimelineEvent } from '@/types/process';

interface ProcessTimelineProps {
  processes: Process[];
  timeline: TimelineEvent[];
  currentTime: number;
  displayTime: number;
  maxTime: number;
}

const stateColors: Record<string, string> = {
  running: 'bg-state-running',
  ready: 'bg-state-ready',
  'io-wait': 'bg-state-io',
  completed: 'bg-state-completed',
  idle: 'bg-muted',
};

export const ProcessTimeline = ({ processes, timeline, displayTime, maxTime }: ProcessTimelineProps) => {
  const totalTime = Math.max(maxTime, 20);
  const timeScale = 100 / totalTime;

  const getMergedEvents = (processId: string) => {
    const events = timeline.filter(e => e.processId === processId && e.state !== 'completed');
    if (events.length === 0) return [];

    const merged: TimelineEvent[] = [];
    let current = { ...events[0] };

    for (let i = 1; i < events.length; i++) {
      if (events[i].state === current.state && events[i].startTime === current.endTime) {
        current.endTime = events[i].endTime;
      } else {
        merged.push(current);
        current = { ...events[i] };
      }
    }
    merged.push(current);
    return merged;
  };

  const timeMarkers = Array.from({ length: Math.ceil(totalTime) + 1 }, (_, i) => i);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <Timer className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Process Timeline</h2>
            {displayTime > 0 && (
              <p className="text-sm text-muted-foreground font-mono">
                Time: <span className="text-primary font-bold">{displayTime}</span> / {maxTime}
              </p>
            )}
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg glass-button">
            <Circle className="w-3 h-3 fill-state-running text-state-running" />
            <span className="text-muted-foreground">Running</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg glass-button">
            <Circle className="w-3 h-3 fill-state-ready text-state-ready" />
            <span className="text-muted-foreground">Ready</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg glass-button">
            <Circle className="w-3 h-3 fill-state-io text-state-io" />
            <span className="text-muted-foreground">Starved</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg glass-button">
            <Circle className="w-3 h-3 fill-state-completed text-state-completed" />
            <span className="text-muted-foreground">Completed</span>
          </div>
        </div>
      </div>

      {processes.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl glass-button flex items-center justify-center">
              <Timer className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <p>Add processes to see the timeline</p>
          </div>
        </div>
      ) : (
        <div className="timeline-scroll">
          <div className="min-w-[800px]">
            {/* Time axis */}
            <div className="flex items-center mb-2 pl-20 relative">
              {timeMarkers.map((t) => (
                <div
                  key={t}
                  className="text-xs text-muted-foreground font-mono"
                  style={{ width: `${timeScale}%`, minWidth: '32px' }}
                >
                  {t}
                </div>
              ))}
              
              {/* Current time indicator */}
              {displayTime > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary to-transparent z-20"
                  style={{ 
                    left: `calc(80px + ${(displayTime / totalTime) * 100}% - 1px)`,
                  }}
                >
                  <div className="absolute -top-1 -left-2 w-4 h-4 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/50" />
                </motion.div>
              )}
            </div>

            {/* Process rows */}
            <div className="space-y-3 relative">
              {/* Current time line through all rows */}
              {displayTime > 0 && (
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-primary/30 z-10"
                  style={{ 
                    left: `calc(80px + ${(displayTime / totalTime) * 100}% - 1px)`,
                  }}
                />
              )}

              {processes.map((process, index) => {
                const events = getMergedEvents(process.id);
                
                return (
                  <motion.div
                    key={process.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-4"
                  >
                    {/* Process ID */}
                    <div className="w-16 flex-shrink-0">
                      <span className={`font-mono font-bold ${process.isStarved ? 'text-state-starved' : 'text-foreground'}`}>
                        {process.id}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        P:{process.originalPriority}
                      </span>
                    </div>

                    {/* Timeline bar */}
                    <div className="flex-1 h-12 rounded-xl glass-button relative overflow-hidden">
                      {/* Grid lines */}
                      <div className="absolute inset-0 flex">
                        {timeMarkers.map((t) => (
                          <div
                            key={t}
                            className={`border-l ${t === displayTime ? 'border-primary' : 'border-border/30'}`}
                            style={{ width: `${timeScale}%`, minWidth: '32px' }}
                          />
                        ))}
                      </div>

                      {/* Event blocks */}
                      {events.map((event, i) => {
                        const left = (event.startTime / totalTime) * 100;
                        const width = ((event.endTime - event.startTime) / totalTime) * 100;
                        const isCurrentlyRunning = event.state === 'running' && 
                          displayTime >= event.startTime && displayTime < event.endTime;
                        
                        return (
                          <motion.div
                            key={`${event.processId}-${event.startTime}-${i}`}
                            initial={{ scaleX: 0, opacity: 0 }}
                            animate={{ scaleX: 1, opacity: 1 }}
                            transition={{ duration: 0.2, delay: 0.05 }}
                            className={`absolute top-1.5 bottom-1.5 rounded-lg ${stateColors[event.state]} ${
                              isCurrentlyRunning ? 'animate-pulse-glow ring-2 ring-state-running/50 z-10' : ''
                            } shadow-md`}
                            style={{
                              left: `${left}%`,
                              width: `${Math.max(width, 2)}%`,
                              transformOrigin: 'left',
                            }}
                          >
                            {event.state === 'running' && (event.endTime - event.startTime) >= 1 && (
                              <span className="absolute inset-0 flex items-center justify-center text-xs font-mono text-white font-bold drop-shadow-md">
                                {event.endTime - event.startTime}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
