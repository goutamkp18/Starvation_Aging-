import { motion } from 'framer-motion';
import { Table, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Process } from '@/types/process';
import { Button } from '@/components/ui/button';
import {
  Table as UITable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ProcessTableProps {
  processes: Process[];
  onRemove: (id: string) => void;
  isSimulationComplete: boolean;
}

export const ProcessTable = ({ processes, onRemove, isSimulationComplete }: ProcessTableProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <Table className="w-5 h-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Process Metrics</h2>
      </div>

      {processes.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl glass-button flex items-center justify-center">
              <Table className="w-6 h-6 text-muted-foreground/50" />
            </div>
            <p>No processes added yet</p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl">
          <UITable>
            <TableHeader>
              <TableRow className="border-border/30 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-semibold">ID</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-center">Arrival</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-center">Burst</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-center">Priority</TableHead>
                {isSimulationComplete && (
                  <>
                    <TableHead className="text-muted-foreground font-semibold text-center">Waiting</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">Turnaround</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">Response</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">Status</TableHead>
                  </>
                )}
                <TableHead className="text-muted-foreground font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processes.map((process, index) => (
                <motion.tr
                  key={process.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-border/20 hover:bg-secondary/30 transition-colors"
                >
                  <TableCell className="font-mono font-bold text-foreground">
                    {process.id}
                  </TableCell>
                  <TableCell className="text-center font-mono text-muted-foreground">
                    {process.arrivalTime}
                  </TableCell>
                  <TableCell className="text-center font-mono text-muted-foreground">
                    {process.burstTime}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-mono font-bold ${
                      process.priority <= 2 
                        ? 'bg-state-running/20 text-state-running' 
                        : process.priority <= 4 
                        ? 'bg-state-ready/20 text-state-ready'
                        : 'bg-state-starved/20 text-state-starved'
                    }`}>
                      {process.priority}
                    </span>
                  </TableCell>
                  {isSimulationComplete && (
                    <>
                      <TableCell className="text-center font-mono">
                        <span className={process.waitingTime > 10 ? 'text-state-starved font-bold' : 'text-foreground'}>
                          {process.waitingTime}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-mono text-foreground">
                        {process.turnaroundTime}
                      </TableCell>
                      <TableCell className="text-center font-mono text-foreground">
                        {process.responseTime}
                      </TableCell>
                      <TableCell className="text-center">
                        {process.isStarved ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-state-starved/20 text-xs text-state-starved font-medium">
                            <AlertTriangle className="w-3 h-3" />
                            Starved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-state-running/20 text-xs text-state-running font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            OK
                          </span>
                        )}
                      </TableCell>
                    </>
                  )}
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemove(process.id)}
                      disabled={isSimulationComplete}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </UITable>
        </div>
      )}
    </motion.div>
  );
};
