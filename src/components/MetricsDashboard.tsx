import { motion } from 'framer-motion';
import { BarChart3, Clock, Timer, Zap, Cpu, Activity } from 'lucide-react';
import { Metrics } from '@/types/process';

interface MetricsDashboardProps {
  metrics: Metrics;
  isComplete: boolean;
}

const MetricCard = ({
  icon: Icon,
  label,
  value,
  unit,
  gradient,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  unit: string;
  gradient: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    className="glass-card p-4 flex items-center gap-4 group hover:scale-[1.02] transition-transform duration-300"
  >
    <div className={`w-12 h-12 rounded-xl ${gradient} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold font-mono text-foreground">
        {value.toFixed(2)}
        <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
      </p>
    </div>
  </motion.div>
);

export const MetricsDashboard = ({ metrics, isComplete }: MetricsDashboardProps) => {
  if (!isComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <BarChart3 className="w-5 h-5 text-primary-foreground" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Performance Metrics</h2>
        </div>
        <div className="flex items-center justify-center h-24 text-muted-foreground">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl glass-button flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-muted-foreground/50" />
            </div>
            <p>Run simulation to see metrics</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <BarChart3 className="w-5 h-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Performance Metrics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          icon={Timer}
          label="Avg. Turnaround Time"
          value={metrics.avgTurnaroundTime}
          unit="ms"
          gradient="bg-gradient-to-br from-primary to-accent"
          delay={0.1}
        />
        <MetricCard
          icon={Clock}
          label="Avg. Waiting Time"
          value={metrics.avgWaitingTime}
          unit="ms"
          gradient="bg-gradient-to-br from-state-ready to-amber-500"
          delay={0.15}
        />
        <MetricCard
          icon={Zap}
          label="Avg. Response Time"
          value={metrics.avgResponseTime}
          unit="ms"
          gradient="bg-gradient-to-br from-state-running to-emerald-500"
          delay={0.2}
        />
        <MetricCard
          icon={Cpu}
          label="CPU Utilization"
          value={metrics.cpuUtilization}
          unit="%"
          gradient="bg-gradient-to-br from-state-io to-purple-500"
          delay={0.25}
        />
        <MetricCard
          icon={Activity}
          label="Throughput"
          value={metrics.throughput}
          unit="p/ms"
          gradient="bg-gradient-to-br from-pink-500 to-rose-500"
          delay={0.3}
        />
      </div>
    </motion.div>
  );
};
