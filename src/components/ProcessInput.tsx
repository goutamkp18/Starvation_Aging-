import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Zap, Scale, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ProcessInputProps {
  onAddProcess: (arrivalTime: number, burstTime: number, priority: number) => void;
  onLoadPreset: (preset: 'starvation' | 'balanced' | 'io-mix') => void;
  onClear: () => void;
  disabled?: boolean;
}

export const ProcessInput = ({ onAddProcess, onLoadPreset, onClear, disabled }: ProcessInputProps) => {
  const [arrivalTime, setArrivalTime] = useState(0);
  const [burstTime, setBurstTime] = useState(4);
  const [priority, setPriority] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (burstTime > 0 && priority > 0) {
      onAddProcess(arrivalTime, burstTime, priority);
      setArrivalTime(prev => prev + 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <Plus className="w-5 h-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Add Process</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="arrival" className="text-muted-foreground text-sm">
              Arrival Time
            </Label>
            <Input
              id="arrival"
              type="number"
              min={0}
              value={arrivalTime}
              onChange={(e) => setArrivalTime(parseInt(e.target.value) || 0)}
              className="glass-input font-mono text-foreground"
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="burst" className="text-muted-foreground text-sm">
              Burst Time
            </Label>
            <Input
              id="burst"
              type="number"
              min={1}
              value={burstTime}
              onChange={(e) => setBurstTime(parseInt(e.target.value) || 1)}
              className="glass-input font-mono text-foreground"
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="priority" className="text-muted-foreground text-sm">
              Priority (1=High)
            </Label>
            <Input
              id="priority"
              type="number"
              min={1}
              max={10}
              value={priority}
              onChange={(e) => setPriority(parseInt(e.target.value) || 1)}
              className="glass-input font-mono text-foreground"
              disabled={disabled}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={disabled}
            className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-primary/25"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Process
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClear}
            disabled={disabled}
            className="glass-button border-destructive/30 text-destructive hover:bg-destructive/10 rounded-xl"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </form>

      <div className="mt-6 pt-6 border-t border-border/30">
        <p className="text-sm text-muted-foreground mb-3">Quick Presets</p>
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onLoadPreset('starvation')}
            disabled={disabled}
            className="glass-button border-state-starved/30 text-state-starved hover:bg-state-starved/10 rounded-xl"
          >
            <Zap className="w-3 h-3 mr-1" />
            Starvation
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onLoadPreset('balanced')}
            disabled={disabled}
            className="glass-button border-state-ready/30 text-state-ready hover:bg-state-ready/10 rounded-xl"
          >
            <Scale className="w-3 h-3 mr-1" />
            Balanced
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onLoadPreset('io-mix')}
            disabled={disabled}
            className="glass-button border-state-io/30 text-state-io hover:bg-state-io/10 rounded-xl"
          >
            <Cpu className="w-3 h-3 mr-1" />
            I/O Mix
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
