import { Header } from '@/components/Header';
import { ProcessInput } from '@/components/ProcessInput';
import { SimulationControls } from '@/components/SimulationControls';
import { ProcessTimeline } from '@/components/ProcessTimeline';
import { ProcessTable } from '@/components/ProcessTable';
import { MetricsDashboard } from '@/components/MetricsDashboard';
import { useScheduler } from '@/hooks/useScheduler';

const Index = () => {
  const {
    processes,
    timeline,
    simState,
    metrics,
    displayTime,
    maxTime,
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
  } = useScheduler();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Mesh gradient background */}
      <div className="fixed inset-0 mesh-gradient pointer-events-none" />

      {/* Floating orbs */}
      <div className="floating-orb w-96 h-96 bg-primary/30 top-0 left-1/4 animate-float" />
      <div className="floating-orb w-80 h-80 bg-accent/20 bottom-1/4 right-1/4 animate-float-delayed" />
      <div className="floating-orb w-64 h-64 bg-primary/20 top-1/2 right-10 animate-float-slow" />
      <div className="floating-orb w-72 h-72 bg-accent/25 bottom-0 left-10 animate-float-delayed" />

      {/* Grid pattern overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), 
                           linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10">
        <Header />

        <main className="container mx-auto px-4 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Controls */}
            <div className="space-y-6">
              <ProcessInput
                onAddProcess={addProcess}
                onLoadPreset={loadPreset}
                onClear={clearProcesses}
                disabled={simState.isRunning || simState.isComplete}
              />
              <SimulationControls
                simState={simState}
                onUpdateSettings={updateSimSettings}
                onRun={runSimulation}
                onPause={pauseSimulation}
                onResume={resumeSimulation}
                onStep={stepForward}
                onReset={resetSimulation}
                hasProcesses={processes.length > 0}
              />
            </div>

            {/* Right Column - Visualization */}
            <div className="lg:col-span-2 space-y-6">
              <ProcessTimeline
                processes={processes}
                timeline={timeline}
                currentTime={simState.currentTime}
                displayTime={displayTime}
                maxTime={maxTime}
              />
              <MetricsDashboard
                metrics={metrics}
                isComplete={simState.isComplete || displayTime > 0}
              />
            </div>
          </div>

          {/* Process Table - Full Width */}
          <div className="mt-6">
            <ProcessTable
              processes={processes}
              onRemove={removeProcess}
              isSimulationComplete={simState.isComplete}
            />
          </div>

          {/* Built With Section */}
          <div className="mt-12 glass-card rounded-2xl p-6 border border-border/30">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="text-xl">🛠️</span> Built With
            </h3>
            <div className="flex flex-wrap gap-3">
              {[
                { name: 'React', icon: '⚛️', color: 'from-cyan-500/20 to-blue-500/20' },
                { name: 'TypeScript', icon: '📘', color: 'from-blue-500/20 to-indigo-500/20' },
                { name: 'Tailwind CSS', icon: '🎨', color: 'from-teal-500/20 to-cyan-500/20' },
                { name: 'Framer Motion', icon: '✨', color: 'from-purple-500/20 to-pink-500/20' },
                { name: 'Shadcn UI', icon: '🧩', color: 'from-slate-500/20 to-gray-500/20' },
                { name: 'Vite', icon: '⚡', color: 'from-yellow-500/20 to-orange-500/20' },
                { name: 'Lucide Icons', icon: '🎯', color: 'from-rose-500/20 to-red-500/20' },
              ].map((tech) => (
                <div
                  key={tech.name}
                  className={`px-4 py-2 rounded-xl bg-gradient-to-r ${tech.color} border border-border/30 backdrop-blur-sm flex items-center gap-2 hover:scale-105 transition-transform cursor-default`}
                >
                  <span>{tech.icon}</span>
                  <span className="text-sm font-medium text-foreground">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
