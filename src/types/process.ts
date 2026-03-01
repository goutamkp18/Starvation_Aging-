export interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  remainingTime: number;
  originalPriority: number;
  waitingTime: number;
  turnaroundTime: number;
  responseTime: number;
  completionTime: number;
  startTime: number | null;
  isCompleted: boolean;
  isStarved: boolean;
}

export type ProcessState = 'running' | 'ready' | 'io-wait' | 'completed' | 'idle';

export interface TimelineEvent {
  processId: string;
  state: ProcessState;
  startTime: number;
  endTime: number;
}

export interface SimulationState {
  currentTime: number;
  isRunning: boolean;
  isPaused: boolean;
  isComplete: boolean;
  agingEnabled: boolean;
  agingRate: number;
  starvationThreshold: number;
  speed: number;
}

export interface Metrics {
  avgTurnaroundTime: number;
  avgWaitingTime: number;
  avgResponseTime: number;
  cpuUtilization: number;
  throughput: number;
}
