import { useState, useCallback, useRef, useEffect } from 'react';
import { Process, TimelineEvent, SimulationState, Metrics } from '@/types/process';

const createProcess = (id: number, arrivalTime: number, burstTime: number, priority: number): Process => ({
  id: `P${id}`,
  arrivalTime,
  burstTime,
  priority,
  remainingTime: burstTime,
  originalPriority: priority,
  waitingTime: 0,
  turnaroundTime: 0,
  responseTime: -1,
  completionTime: 0,
  startTime: null,
  isCompleted: false,
  isStarved: false,
});

const initialSimState: SimulationState = {
  currentTime: 0,
  isRunning: false,
  isPaused: false,
  isComplete: false,
  agingEnabled: false,
  agingRate: 2,
  starvationThreshold: 5,
  speed: 1,
};

export const useScheduler = () => {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [simState, setSimState] = useState<SimulationState>(initialSimState);
  const [metrics, setMetrics] = useState<Metrics>({
    avgTurnaroundTime: 0,
    avgWaitingTime: 0,
    avgResponseTime: 0,
    cpuUtilization: 0,
    throughput: 0,
  });
  const [displayTime, setDisplayTime] = useState(0);
  const [fullTimeline, setFullTimeline] = useState<TimelineEvent[]>([]);
  const [finalProcesses, setFinalProcesses] = useState<Process[]>([]);
  
  const processCounter = useRef(1);
  const animationRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const addProcess = useCallback((arrivalTime: number, burstTime: number, priority: number) => {
    const newProcess = createProcess(processCounter.current, arrivalTime, burstTime, priority);
    processCounter.current += 1;
    setProcesses(prev => [...prev, newProcess]);
  }, []);

  const removeProcess = useCallback((id: string) => {
    setProcesses(prev => prev.filter(p => p.id !== id));
  }, []);

  const clearProcesses = useCallback(() => {
    setProcesses([]);
    setTimeline([]);
    setFullTimeline([]);
    setFinalProcesses([]);
    setSimState(initialSimState);
    setDisplayTime(0);
    processCounter.current = 1;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  const loadPreset = useCallback((preset: 'starvation' | 'balanced' | 'io-mix') => {
    clearProcesses();
    processCounter.current = 1;
    
    let presetProcesses: Process[] = [];
    
    if (preset === 'starvation') {
      presetProcesses = [
        createProcess(1, 0, 8, 5),
        createProcess(2, 0, 6, 5),
        createProcess(3, 1, 3, 1),
        createProcess(4, 2, 4, 1),
        createProcess(5, 3, 5, 1),
      ];
    } else if (preset === 'balanced') {
      presetProcesses = [
        createProcess(1, 0, 4, 2),
        createProcess(2, 1, 3, 3),
        createProcess(3, 2, 5, 1),
        createProcess(4, 3, 2, 4),
        createProcess(5, 4, 3, 2),
      ];
    } else if (preset === 'io-mix') {
      presetProcesses = [
        createProcess(1, 0, 6, 2),
        createProcess(2, 0, 4, 3),
        createProcess(3, 2, 8, 1),
        createProcess(4, 3, 3, 4),
        createProcess(5, 5, 5, 2),
      ];
    }
    
    processCounter.current = presetProcesses.length + 1;
    setProcesses(presetProcesses);
  }, [clearProcesses]);

  const updateSimSettings = useCallback((updates: Partial<SimulationState>) => {
    setSimState(prev => ({ ...prev, ...updates }));
  }, []);

  const computeFullSimulation = useCallback(() => {
    if (processes.length === 0) return { timeline: [], processes: [], maxTime: 0 };

    const simProcesses = processes.map(p => ({ ...p }));
    let currentTime = 0;
    const newTimeline: TimelineEvent[] = [];
    const maxTime = 100;

    while (simProcesses.some(p => !p.isCompleted) && currentTime < maxTime) {
      const readyQueue = simProcesses.filter(
        p => p.arrivalTime <= currentTime && !p.isCompleted
      );

      if (readyQueue.length === 0) {
        newTimeline.push({
          processId: 'IDLE',
          state: 'idle',
          startTime: currentTime,
          endTime: currentTime + 1,
        });
        currentTime++;
        continue;
      }

      if (simState.agingEnabled) {
        readyQueue.forEach(p => {
          const waitTime = currentTime - p.arrivalTime - (p.burstTime - p.remainingTime);
          if (waitTime > simState.starvationThreshold) {
            const agingBoost = Math.floor(waitTime / simState.agingRate);
            p.priority = Math.max(1, p.originalPriority - agingBoost);
          }
        });
      }

      readyQueue.forEach(p => {
        const waitTime = currentTime - p.arrivalTime - (p.burstTime - p.remainingTime);
        p.isStarved = waitTime > simState.starvationThreshold && p.remainingTime === p.burstTime;
      });

      readyQueue.sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.arrivalTime - b.arrivalTime;
      });

      const selectedProcess = readyQueue[0];

      if (selectedProcess.startTime === null) {
        selectedProcess.startTime = currentTime;
        selectedProcess.responseTime = currentTime - selectedProcess.arrivalTime;
      }

      // Execute one time unit at a time for step-by-step visualization
      const execDuration = 1;
      
      newTimeline.push({
        processId: selectedProcess.id,
        state: 'running',
        startTime: currentTime,
        endTime: currentTime + execDuration,
      });

      // Add waiting/starved state for other ready processes
      readyQueue.slice(1).forEach(p => {
        newTimeline.push({
          processId: p.id,
          state: p.isStarved ? 'io-wait' : 'ready',
          startTime: currentTime,
          endTime: currentTime + execDuration,
        });
      });

      currentTime += execDuration;
      selectedProcess.remainingTime -= execDuration;

      if (selectedProcess.remainingTime <= 0) {
        selectedProcess.isCompleted = true;
        selectedProcess.completionTime = currentTime;
        selectedProcess.turnaroundTime = selectedProcess.completionTime - selectedProcess.arrivalTime;
        selectedProcess.waitingTime = selectedProcess.turnaroundTime - selectedProcess.burstTime;
      }

      simProcesses
        .filter(p => !p.isCompleted && p.arrivalTime <= currentTime && p.id !== selectedProcess.id)
        .forEach(p => {
          p.waitingTime += execDuration;
        });
    }

    return { timeline: newTimeline, processes: simProcesses, maxTime: currentTime };
  }, [processes, simState.agingEnabled, simState.agingRate, simState.starvationThreshold]);

  const runSimulation = useCallback(() => {
    if (processes.length === 0) return;

    const { timeline: computedTimeline, processes: computedProcesses, maxTime } = computeFullSimulation();
    
    setFullTimeline(computedTimeline);
    setFinalProcesses(computedProcesses);
    setDisplayTime(0);
    setTimeline([]);
    setSimState(prev => ({ ...prev, isRunning: true, isPaused: false, isComplete: false }));

    // Calculate metrics
    const completedProcesses = computedProcesses.filter(p => p.isCompleted);
    const totalTurnaround = completedProcesses.reduce((sum, p) => sum + p.turnaroundTime, 0);
    const totalWaiting = completedProcesses.reduce((sum, p) => sum + p.waitingTime, 0);
    const totalResponse = completedProcesses.reduce((sum, p) => sum + p.responseTime, 0);
    const totalBurst = completedProcesses.reduce((sum, p) => sum + p.burstTime, 0);

    setMetrics({
      avgTurnaroundTime: completedProcesses.length > 0 ? totalTurnaround / completedProcesses.length : 0,
      avgWaitingTime: completedProcesses.length > 0 ? totalWaiting / completedProcesses.length : 0,
      avgResponseTime: completedProcesses.length > 0 ? totalResponse / completedProcesses.length : 0,
      cpuUtilization: maxTime > 0 ? (totalBurst / maxTime) * 100 : 0,
      throughput: maxTime > 0 ? completedProcesses.length / maxTime : 0,
    });
  }, [processes, computeFullSimulation]);

  // Animation effect
  useEffect(() => {
    if (!simState.isRunning || simState.isPaused || fullTimeline.length === 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const maxTime = Math.max(...fullTimeline.map(e => e.endTime));

    intervalRef.current = setInterval(() => {
      setDisplayTime(prev => {
        const next = prev + 1;
        if (next >= maxTime) {
          setSimState(s => ({ ...s, isRunning: false, isComplete: true, currentTime: maxTime }));
          setProcesses(finalProcesses);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return maxTime;
        }
        return next;
      });
    }, 500 / simState.speed);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [simState.isRunning, simState.isPaused, simState.speed, fullTimeline, finalProcesses]);

  // Update visible timeline based on displayTime
  useEffect(() => {
    const visibleEvents = fullTimeline.filter(e => e.startTime < displayTime);
    setTimeline(visibleEvents);
  }, [displayTime, fullTimeline]);

  const pauseSimulation = useCallback(() => {
    setSimState(prev => ({ ...prev, isPaused: true }));
  }, []);

  const resumeSimulation = useCallback(() => {
    setSimState(prev => ({ ...prev, isPaused: false }));
  }, []);

  const stepForward = useCallback(() => {
    if (fullTimeline.length === 0) return;
    const maxTime = Math.max(...fullTimeline.map(e => e.endTime));
    
    setDisplayTime(prev => {
      const next = prev + 1;
      if (next >= maxTime) {
        setSimState(s => ({ ...s, isRunning: false, isComplete: true, currentTime: maxTime }));
        setProcesses(finalProcesses);
        return maxTime;
      }
      return next;
    });
  }, [fullTimeline, finalProcesses]);

  const resetSimulation = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    setProcesses(prev => prev.map(p => ({
      ...p,
      remainingTime: p.burstTime,
      priority: p.originalPriority,
      waitingTime: 0,
      turnaroundTime: 0,
      responseTime: -1,
      completionTime: 0,
      startTime: null,
      isCompleted: false,
      isStarved: false,
    })));
    setTimeline([]);
    setFullTimeline([]);
    setFinalProcesses([]);
    setDisplayTime(0);
    setSimState(prev => ({ ...prev, isComplete: false, isRunning: false, isPaused: false, currentTime: 0 }));
    setMetrics({
      avgTurnaroundTime: 0,
      avgWaitingTime: 0,
      avgResponseTime: 0,
      cpuUtilization: 0,
      throughput: 0,
    });
  }, []);

  return {
    processes,
    timeline,
    simState,
    metrics,
    displayTime,
    maxTime: fullTimeline.length > 0 ? Math.max(...fullTimeline.map(e => e.endTime)) : 0,
    addProcess,
    removeProcess,
    clearProcesses,
    loadPreset,
    updateSimSettings,
    runSimulation,
    pauseSimulation,
    resumeSimulation,
    stepForward,
    resetSimulation,
  };
};
