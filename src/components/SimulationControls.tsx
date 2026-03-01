import { motion } from 'framer-motion';
import { Settings, Play, Pause, RotateCcw, Clock, TrendingUp, AlertTriangle, StepForward, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { SimulationState } from '@/types/process';

interface SimulationControlsProps {
  simState: SimulationState;
  onUpdateSettings: (updates: Partial<SimulationState>) => void;
  onRun: () => void;
  onPause: () => void;
  onResume: () => void;
  onStep: () => void;
  onReset: () => void;
  hasProcesses: boolean;
}

export const SimulationControls = ({
  simState,
  onUpdateSettings,
  onRun,
  onPause,
  onResume,
  onStep,
  onReset,
  hasProcesses,
}: SimulationControlsProps) => {
  const isSimulating = simState.isRunning && !simState.isPaused;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <Settings className="w-5 h-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Simulation Controls</h2>
      </div>

      <div className="space-y-6">
        {/* Aging Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl glass-button">
          <div className="flex items-center gap-3">
            <TrendingUp className={`w-5 h-5 ${simState.agingEnabled ? 'text-state-running' : 'text-muted-foreground'}`} />
            <div>
              <Label className="text-foreground font-medium">Enable Aging</Label>
              <p className="text-xs text-muted-foreground">Prevents starvation</p>
            </div>
          </div>
          <Switch
            checked={simState.agingEnabled}
            onCheckedChange={(checked) => onUpdateSettings({ agingEnabled: checked })}
            disabled={simState.isRunning || simState.isComplete}
          />
        </div>

        {/* Aging Rate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <Label className="text-muted-foreground">Aging Rate</Label>
            </div>
            <span className="font-mono text-primary font-semibold">{simState.agingRate}x</span>
          </div>
          <Slider
            value={[simState.agingRate]}
            onValueChange={([value]) => onUpdateSettings({ agingRate: value })}
            min={1}
            max={5}
            step={1}
            disabled={!simState.agingEnabled || simState.isRunning || simState.isComplete}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Slow</span>
            <span>Fast</span>
          </div>
        </div>

        {/* Starvation Threshold */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-state-starved" />
              <Label className="text-muted-foreground">Starvation Threshold</Label>
            </div>
            <span className="font-mono text-state-starved font-semibold">{simState.starvationThreshold}ms</span>
          </div>
          <Slider
            value={[simState.starvationThreshold]}
            onValueChange={([value]) => onUpdateSettings({ starvationThreshold: value })}
            min={2}
            max={15}
            step={1}
            disabled={simState.isRunning || simState.isComplete}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Sensitive</span>
            <span>Tolerant</span>
          </div>
        </div>

        {/* Speed Control */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-muted-foreground" />
              <Label className="text-muted-foreground">Animation Speed</Label>
            </div>
            <span className="font-mono text-primary font-semibold">{simState.speed}x</span>
          </div>
          <Slider
            value={[simState.speed]}
            onValueChange={([value]) => onUpdateSettings({ speed: value })}
            min={0.5}
            max={4}
            step={0.5}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0.5x</span>
            <span>4x</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4 border-t border-border/30">
          {/* Main control row */}
          <div className="flex gap-2">
            {!simState.isRunning && !simState.isComplete ? (
              <Button
                onClick={onRun}
                disabled={!hasProcesses}
                className="flex-1 bg-gradient-to-r from-state-running to-emerald-500 hover:opacity-90 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-state-running/25"
              >
                <Play className="w-4 h-4 mr-2" />
                Run Simulation
              </Button>
            ) : isSimulating ? (
              <Button
                onClick={onPause}
                className="flex-1 bg-gradient-to-r from-state-ready to-amber-500 hover:opacity-90 text-white font-semibold rounded-xl"
              >
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
            ) : simState.isPaused ? (
              <Button
                onClick={onResume}
                className="flex-1 bg-gradient-to-r from-state-running to-emerald-500 hover:opacity-90 text-white font-semibold rounded-xl"
              >
                <Play className="w-4 h-4 mr-2" />
                Resume
              </Button>
            ) : null}

            {(simState.isPaused || (!simState.isRunning && simState.isComplete === false && simState.currentTime > 0)) && (
              <Button
                variant="outline"
                onClick={onStep}
                className="glass-button border-primary/30 text-primary hover:bg-primary/10 rounded-xl"
              >
                <StepForward className="w-4 h-4" />
              </Button>
            )}

            <Button
              variant="outline"
              onClick={onReset}
              disabled={!simState.isRunning && !simState.isComplete && simState.currentTime === 0}
              className="glass-button border-muted-foreground/30 rounded-xl"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Status indicator */}
          {(simState.isRunning || simState.isComplete) && (
            <div className="flex items-center justify-center gap-2 py-3 rounded-xl glass-button">
              <span className={`w-2 h-2 rounded-full ${
                isSimulating ? 'bg-state-running animate-pulse' : 
                simState.isPaused ? 'bg-state-ready' : 
                simState.isComplete ? 'bg-state-completed' : 'bg-muted'
              }`} />
              <span className="text-sm text-muted-foreground font-medium">
                {isSimulating ? 'Simulating...' : 
                 simState.isPaused ? 'Paused' : 
                 simState.isComplete ? 'Complete' : 'Ready'}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
