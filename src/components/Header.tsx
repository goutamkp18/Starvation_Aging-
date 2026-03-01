import { motion } from 'framer-motion';
import { Cpu, GitBranch } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Header = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="relative"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-effect">
                <Cpu className="w-7 h-7 text-primary-foreground" />
              </div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-1 border-2 border-dashed border-primary/30 rounded-2xl"
              />
            </motion.div>
            
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                <span className="gradient-text">Process Aging</span>
                <span className="text-foreground"> Visualizer</span>
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                <GitBranch className="w-4 h-4" />
                CPU Scheduling: Starvation & Aging Simulation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full glass-button"
            >
              <span className="w-2 h-2 rounded-full bg-state-running animate-pulse" />
              <span className="text-sm text-muted-foreground">Priority Scheduling</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <ThemeToggle />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};
