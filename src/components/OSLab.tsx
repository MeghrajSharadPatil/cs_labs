/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RotateCcw, Plus, Trash2, Cpu, 
  Clock, CheckCircle, HelpCircle, FileText, PlayCircle, 
  TrendingUp, Activity, Layers, Network, Smartphone, Award,
  BookOpen, ChevronRight, BarChart2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { OSType, Job, JobState, SimulationLog, SimulationMetrics } from '../types';

const COLOR_PALETTE = [
  'bg-indigo-500 border-indigo-600',
  'bg-emerald-500 border-emerald-600',
  'bg-rose-500 border-rose-600',
  'bg-amber-500 border-amber-600',
  'bg-sky-500 border-sky-600',
  'bg-violet-500 border-violet-600',
];

const TEXT_COLOR_PALETTE = [
  'text-indigo-500',
  'text-emerald-500',
  'text-rose-500',
  'text-amber-500',
  'text-sky-500',
  'text-violet-500',
];

const INITIAL_JOBS: Omit<Job, 'state' | 'remainingTime' | 'ioRemaining'>[] = [
  { id: '1', name: 'Job-A (Payroll)', burstTime: 5, ioTriggerTime: 2, ioDuration: 3, arrivalTime: 0, waitingTime: 0, completionTime: 0, color: COLOR_PALETTE[0] },
  { id: '2', name: 'Job-B (Billing)', burstTime: 3, ioTriggerTime: 0, ioDuration: 0, arrivalTime: 0, waitingTime: 0, completionTime: 0, color: COLOR_PALETTE[1] },
  { id: '3', name: 'Job-C (Database)', burstTime: 6, ioTriggerTime: 1, ioDuration: 2, arrivalTime: 0, waitingTime: 0, completionTime: 0, color: COLOR_PALETTE[2] },
  { id: '4', name: 'Job-D (Report)', burstTime: 2, ioTriggerTime: 0, ioDuration: 0, arrivalTime: 0, waitingTime: 0, completionTime: 0, color: COLOR_PALETTE[3] },
];

export default function OSLab() {
  // Navigation tabs for Study Guide
  const [activeStudyTab, setActiveStudyTab] = useState<OSType>('batch');
  const [activeTab, setActiveTab] = useState<'study' | 'playground'>('playground');

  // Simulation parameters
  const [osType, setOsType] = useState<OSType>('multiprogramming');
  const [timeQuantum, setTimeQuantum] = useState<number>(2);
  const [cpuCount, setCpuCount] = useState<number>(2);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(600); // ms per tick

  // Job List
  const [jobsConfig, setJobsConfig] = useState<Omit<Job, 'state' | 'remainingTime' | 'ioRemaining'>[]>(INITIAL_JOBS);
  
  // Custom Job Form states
  const [newJobName, setNewJobName] = useState('');
  const [newJobBurst, setNewJobBurst] = useState(4);
  const [newJobIOTrigger, setNewJobIOTrigger] = useState(0);
  const [newJobIODuration, setNewJobIODuration] = useState(0);

  // Simulation Runtime States
  const [tick, setTick] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [readyQueue, setReadyQueue] = useState<string[]>([]);
  const [activeJobs, setActiveJobs] = useState<(string | null)[]>([null]); // holds job IDs, index represents CPU ID
  const [ioQueue, setIoQueue] = useState<string[]>([]);
  const [quantumSpent, setQuantumSpent] = useState<number>(0);
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  const [ganttData, setGanttData] = useState<{ tick: number; cpus: (string | null)[] }[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  // CPU utilization metrics
  const [totalCpuTicks, setTotalCpuTicks] = useState<number>(0);
  const [idleCpuTicks, setIdleCpuTicks] = useState<number>(0);

  // Sync activeJobs size to CPU count
  useEffect(() => {
    if (osType === 'multiprocessing') {
      setActiveJobs(Array(cpuCount).fill(null));
    } else {
      setActiveJobs([null]);
    }
  }, [osType, cpuCount]);

  // Reset simulation when config changes
  useEffect(() => {
    resetSimulation();
  }, [osType, jobsConfig, timeQuantum, cpuCount]);

  // Run simulation interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        stepSimulation();
      }, simulationSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, tick, jobs, readyQueue, activeJobs, ioQueue, quantumSpent, osType, cpuCount, simulationSpeed]);

  const addLog = (message: string, type: SimulationLog['type'] = 'info') => {
    setLogs(prev => [{ tick, message, type }, ...prev]);
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setTick(0);
    setIsCompleted(false);
    setQuantumSpent(0);
    setTotalCpuTicks(0);
    setIdleCpuTicks(0);
    setLogs([{ tick: 0, message: `System initialized with ${osType.toUpperCase()} Operating System.`, type: 'info' }]);
    setGanttData([]);

    // Map starting state
    const initialRunJobs: Job[] = jobsConfig.map(j => ({
      ...j,
      remainingTime: j.burstTime,
      ioRemaining: 0,
      state: 'ready',
      waitingTime: 0,
      completionTime: 0,
    }));

    setJobs(initialRunJobs);
    setReadyQueue(jobsConfig.map(j => j.id));
    
    if (osType === 'multiprocessing') {
      setActiveJobs(Array(cpuCount).fill(null));
    } else {
      setActiveJobs([null]);
    }
    setIoQueue([]);
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobName.trim()) return;

    const colorIndex = jobsConfig.length % COLOR_PALETTE.length;
    const newJob: Omit<Job, 'state' | 'remainingTime' | 'ioRemaining'> = {
      id: (jobsConfig.length + 1).toString(),
      name: newJobName.trim(),
      burstTime: newJobBurst,
      ioTriggerTime: newJobIOTrigger,
      ioDuration: newJobIODuration,
      arrivalTime: 0,
      waitingTime: 0,
      completionTime: 0,
      color: COLOR_PALETTE[colorIndex]
    };

    setJobsConfig([...jobsConfig, newJob]);
    setNewJobName('');
    setNewJobBurst(4);
    setNewJobIOTrigger(0);
    setNewJobIODuration(0);
  };

  const handleDeleteJob = (id: string) => {
    if (jobsConfig.length <= 1) {
      alert("You need to keep at least one job in the simulator config!");
      return;
    }
    setJobsConfig(jobsConfig.filter(j => j.id !== id));
  };

  const stepSimulation = () => {
    if (isCompleted) {
      setIsRunning(false);
      return;
    }

    // Clone current state variables
    let updatedJobs = [...jobs];
    let updatedReadyQueue = [...readyQueue];
    let updatedActiveJobs = [...activeJobs];
    let updatedIoQueue = [...ioQueue];
    let nextQuantumSpent = quantumSpent;
    let nextTick = tick + 1;
    let currentLogs: { message: string; type: SimulationLog['type'] }[] = [];

    // Check if everything is done
    const allDone = updatedJobs.every(j => j.state === 'completed');
    if (allDone) {
      setIsCompleted(true);
      setIsRunning(false);
      addLog("All processes completed execution successfully!", "success");
      return;
    }

    // 1. Process I/O queues first (for multitasking, multiprogramming, and multiprocessing)
    // Decrement remaining I/O ticks for blocked jobs
    if (osType !== 'batch') {
      const finishedIoIds: string[] = [];
      updatedIoQueue = updatedIoQueue.map(jobId => {
        const job = updatedJobs.find(j => j.id === jobId)!;
        const newIoRemaining = job.ioRemaining - 1;
        
        job.ioRemaining = newIoRemaining;
        if (newIoRemaining <= 0) {
          job.state = 'ready';
          finishedIoIds.push(jobId);
          currentLogs.push({ message: `${job.name} completed I/O operations and returned to Ready Queue.`, type: 'success' });
          return null;
        }
        return jobId;
      }).filter(Boolean) as string[];

      // Put completed I/O jobs back into ready queue
      updatedReadyQueue.push(...finishedIoIds);
    }

    // 2. Schedule CPUs based on Operating System Type
    if (osType === 'batch') {
      // BATCH OS logic: Runs sequentially. 
      // If active job has I/O wait, CPU stands completely idle, blocks waiting for it.
      let activeJobId = updatedActiveJobs[0];
      let activeJob = activeJobId ? updatedJobs.find(j => j.id === activeJobId) : null;

      if (activeJob) {
        if (activeJob.state === 'io_wait') {
          // Job is currently doing I/O. Under Batch OS, the CPU stays 100% idle!
          activeJob.ioRemaining -= 1;
          currentLogs.push({ message: `CPU BLOCKED: Waiting for ${activeJob.name} to complete I/O (Remaining: ${activeJob.ioRemaining}s).`, type: 'warning' });
          
          if (activeJob.ioRemaining <= 0) {
            activeJob.state = 'running';
            currentLogs.push({ message: `${activeJob.name} finished I/O. CPU resumes execution.`, type: 'info' });
          }
        } else {
          // Running normally
          activeJob.remainingTime -= 1;
          
          // Check for I/O trigger
          if (activeJob.remainingTime > 0 && activeJob.ioTriggerTime > 0 && activeJob.remainingTime === (activeJob.burstTime - activeJob.ioTriggerTime)) {
            activeJob.state = 'io_wait';
            activeJob.ioRemaining = activeJob.ioDuration;
            currentLogs.push({ message: `${activeJob.name} requested input/output. CPU is now BLOCKED and waiting.`, type: 'warning' });
          } else if (activeJob.remainingTime === 0) {
            activeJob.state = 'completed';
            activeJob.completionTime = nextTick;
            currentLogs.push({ message: `${activeJob.name} completed batch execution.`, type: 'success' });
            updatedActiveJobs[0] = null;
          }
        }
      }

      // If CPU is empty, fetch next job in sequence
      if (!updatedActiveJobs[0] && updatedReadyQueue.length > 0) {
        const nextJobId = updatedReadyQueue.shift()!;
        const nextJob = updatedJobs.find(j => j.id === nextJobId)!;
        nextJob.state = 'running';
        updatedActiveJobs[0] = nextJobId;
        currentLogs.push({ message: `Operator loaded ${nextJob.name} to the processor.`, type: 'info' });
      }

    } else if (osType === 'multiprogramming') {
      // MULTIPROGRAMMING: Single CPU. Switch to next job instantly if current job goes to I/O wait.
      let activeJobId = updatedActiveJobs[0];
      let activeJob = activeJobId ? updatedJobs.find(j => j.id === activeJobId) : null;

      if (activeJob) {
        activeJob.remainingTime -= 1;

        // Check for I/O trigger
        if (activeJob.remainingTime > 0 && activeJob.ioTriggerTime > 0 && activeJob.remainingTime === (activeJob.burstTime - activeJob.ioTriggerTime)) {
          activeJob.state = 'io_wait';
          activeJob.ioRemaining = activeJob.ioDuration;
          updatedIoQueue.push(activeJobId);
          currentLogs.push({ message: `${activeJob.name} initiated I/O. CPU instantly context-switches.`, type: 'warning' });
          updatedActiveJobs[0] = null; // CPU freed up
        } else if (activeJob.remainingTime === 0) {
          activeJob.state = 'completed';
          activeJob.completionTime = nextTick;
          currentLogs.push({ message: `${activeJob.name} finished execution.`, type: 'success' });
          updatedActiveJobs[0] = null;
        }
      }

      // If CPU is idle, grab next ready job
      if (!updatedActiveJobs[0] && updatedReadyQueue.length > 0) {
        const nextJobId = updatedReadyQueue.shift()!;
        const nextJob = updatedJobs.find(j => j.id === nextJobId)!;
        nextJob.state = 'running';
        updatedActiveJobs[0] = nextJobId;
        currentLogs.push({ message: `CPU loaded ${nextJob.name} from memory (Ready state).`, type: 'info' });
      }

    } else if (osType === 'timesharing') {
      // TIME-SHARING: Single CPU. Preempts after a time slice/quantum.
      let activeJobId = updatedActiveJobs[0];
      let activeJob = activeJobId ? updatedJobs.find(j => j.id === activeJobId) : null;

      if (activeJob) {
        activeJob.remainingTime -= 1;
        nextQuantumSpent += 1;

        // Check for I/O trigger
        if (activeJob.remainingTime > 0 && activeJob.ioTriggerTime > 0 && activeJob.remainingTime === (activeJob.burstTime - activeJob.ioTriggerTime)) {
          activeJob.state = 'io_wait';
          activeJob.ioRemaining = activeJob.ioDuration;
          updatedIoQueue.push(activeJobId);
          currentLogs.push({ message: `${activeJob.name} started I/O wait. Swapping process out.`, type: 'warning' });
          updatedActiveJobs[0] = null;
          nextQuantumSpent = 0;
        } else if (activeJob.remainingTime === 0) {
          activeJob.state = 'completed';
          activeJob.completionTime = nextTick;
          currentLogs.push({ message: `${activeJob.name} completed execution within its time quantum.`, type: 'success' });
          updatedActiveJobs[0] = null;
          nextQuantumSpent = 0;
        } else if (nextQuantumSpent >= timeQuantum) {
          // Preemption!
          activeJob.state = 'ready';
          updatedReadyQueue.push(activeJobId); // send to back
          currentLogs.push({ message: `Quantum of ${timeQuantum}s expired for ${activeJob.name}. Preempting to ready queue.`, type: 'warning' });
          updatedActiveJobs[0] = null;
          nextQuantumSpent = 0;
        }
      }

      // Pull new job if CPU empty
      if (!updatedActiveJobs[0] && updatedReadyQueue.length > 0) {
        const nextJobId = updatedReadyQueue.shift()!;
        const nextJob = updatedJobs.find(j => j.id === nextJobId)!;
        nextJob.state = 'running';
        updatedActiveJobs[0] = nextJobId;
        nextQuantumSpent = 0;
        currentLogs.push({ message: `Allocating CPU slice to ${nextJob.name} (Round-Robin).`, type: 'info' });
      }

    } else if (osType === 'multiprocessing') {
      // MULTIPROCESSING: Multiple CPUs running ready jobs simultaneously
      // Process each CPU
      for (let cpuIdx = 0; cpuIdx < cpuCount; cpuIdx++) {
        let activeJobId = updatedActiveJobs[cpuIdx];
        let activeJob = activeJobId ? updatedJobs.find(j => j.id === activeJobId) : null;

        if (activeJob) {
          activeJob.remainingTime -= 1;

          // Check for I/O
          if (activeJob.remainingTime > 0 && activeJob.ioTriggerTime > 0 && activeJob.remainingTime === (activeJob.burstTime - activeJob.ioTriggerTime)) {
            activeJob.state = 'io_wait';
            activeJob.ioRemaining = activeJob.ioDuration;
            updatedIoQueue.push(activeJobId);
            currentLogs.push({ message: `[CPU ${cpuIdx + 1}] ${activeJob.name} initiated I/O, core released.`, type: 'warning' });
            updatedActiveJobs[cpuIdx] = null;
          } else if (activeJob.remainingTime === 0) {
            activeJob.state = 'completed';
            activeJob.completionTime = nextTick;
            currentLogs.push({ message: `[CPU ${cpuIdx + 1}] ${activeJob.name} completed execution successfully.`, type: 'success' });
            updatedActiveJobs[cpuIdx] = null;
          }
        }

        // Fill empty core
        if (!updatedActiveJobs[cpuIdx] && updatedReadyQueue.length > 0) {
          const nextJobId = updatedReadyQueue.shift()!;
          const nextJob = updatedJobs.find(j => j.id === nextJobId)!;
          nextJob.state = 'running';
          updatedActiveJobs[cpuIdx] = nextJobId;
          currentLogs.push({ message: `[CPU ${cpuIdx + 1}] Fetched ${nextJob.name} for execution.`, type: 'info' });
        }
      }
    }

    // 3. Accumulate statistics
    // Waiting time updates for all jobs that are 'ready'
    updatedJobs = updatedJobs.map(job => {
      if (updatedReadyQueue.includes(job.id)) {
        return { ...job, waitingTime: job.waitingTime + 1 };
      }
      return job;
    });

    // CPU Metrics logging for this tick
    const idleCount = updatedActiveJobs.filter(id => {
      if (id === null) return true;
      const job = updatedJobs.find(j => j.id === id);
      return job?.state === 'io_wait'; // Batch OS specific idle wait
    }).length;

    setTotalCpuTicks(prev => prev + updatedActiveJobs.length);
    setIdleCpuTicks(prev => prev + idleCount);

    // Save gantt timeline data
    setGanttData(prev => [...prev, { tick: nextTick, cpus: [...updatedActiveJobs] }]);

    // Commit state
    setTick(nextTick);
    setJobs(updatedJobs);
    setReadyQueue(updatedReadyQueue);
    setActiveJobs(updatedActiveJobs);
    setIoQueue(updatedIoQueue);
    setQuantumSpent(nextQuantumSpent);

    // Write batch logs
    if (currentLogs.length > 0) {
      setLogs(prev => [
        ...currentLogs.map(l => ({ tick: nextTick, message: l.message, type: l.type })),
        ...prev
      ]);
    } else {
      // Quiet tick log
      setLogs(prev => [{ tick: nextTick, message: `System clocked tick ${nextTick}. No scheduling changes.`, type: 'info' as const }, ...prev]);
    }

    // Check if everything is now done
    const allDonePost = updatedJobs.every(j => j.state === 'completed');
    if (allDonePost) {
      setIsCompleted(true);
      setIsRunning(false);
      setLogs(prev => [{ tick: nextTick, message: "All processes completed execution successfully!", type: 'success' }, ...prev]);
    }
  };

  // Compute live statistics for display
  const completedJobsCount = jobs.filter(j => j.state === 'completed').length;
  const avgWaitingTime = jobs.length > 0 ? (jobs.reduce((sum, j) => sum + j.waitingTime, 0) / jobs.length).toFixed(1) : '0.0';
  const cpuUtilizationPercent = totalCpuTicks > 0 ? (((totalCpuTicks - idleCpuTicks) / totalCpuTicks) * 100).toFixed(1) : '0.0';
  const throughput = tick > 0 ? (completedJobsCount / tick).toFixed(3) : '0.000';

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="os-lab-root">
      {/* Top control bar inside module */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Core OS Lab: Types of Operating Systems
              <span className="text-xs bg-indigo-500/20 text-indigo-300 font-normal px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                Course: CS-301
              </span>
            </h2>
            <p className="text-xs text-slate-400">Interactive visual simulation modeling scheduling, context-switching, and processor states</p>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex space-x-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
          <button 
            id="btn-tab-study"
            onClick={() => setActiveTab('study')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'study' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Core Study Guide</span>
          </button>
          <button 
            id="btn-tab-playground"
            onClick={() => setActiveTab('playground')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'playground' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Activity className="w-4 h-4" />
            <span>Interactive Simulator Lab</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'study' ? (
          /* CORE STUDY GUIDE WINDOW */
          <div className="h-full flex flex-col md:flex-row overflow-y-auto" id="study-guide-window">
            {/* Guide sidebar */}
            <div className="w-full md:w-80 bg-slate-950 border-r border-slate-800 p-6 flex flex-col space-y-3 shrink-0">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">OS Taxonomy</h3>
              {[
                { id: 'batch', name: '1. Batch OS', icon: Layers, desc: 'Groups similar jobs, runs sequentially' },
                { id: 'multiprogramming', name: '2. Multi-Programming', icon: Cpu, desc: 'Switches on I/O wait' },
                { id: 'timesharing', name: '3. Time-Sharing / Multitasking', icon: Clock, desc: 'Round-robin preemptive time-slicing' },
                { id: 'multiprocessing', name: '4. Multi-Processing', icon: Network, desc: 'Parallel execution across multiple CPUs' },
              ].map(item => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.id}
                    id={`study-btn-${item.id}`}
                    onClick={() => setActiveStudyTab(item.id as OSType)}
                    className={`flex items-start text-left space-x-3 p-3 rounded-lg border transition-all ${activeStudyTab === item.id ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-inner' : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                  >
                    <IconComponent className={`w-5 h-5 mt-0.5 ${activeStudyTab === item.id ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-sm font-semibold">{item.name}</div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
              
              <div className="pt-6 border-t border-slate-800 mt-auto">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-2 text-slate-400">
                  <div className="font-bold text-white flex items-center gap-1.5 mb-1 text-xs">
                    <Award className="w-4 h-4 text-amber-500" />
                    Student Practice Tip
                  </div>
                  Go to the <span className="font-semibold text-indigo-400">Simulator Tab</span> to run actual jobs under these OS types and observe how their scheduling logic matches this theory!
                </div>
              </div>
            </div>

            {/* Guide core content area */}
            <div className="flex-1 p-8 overflow-y-auto bg-slate-900" id="study-content-pane">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStudyTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="max-w-4xl space-y-8"
                >
                  {/* Subject Title and Header */}
                  <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
                      {activeStudyTab === 'batch' && 'Batch Operating System'}
                      {activeStudyTab === 'multiprogramming' && 'Multi-Programming Operating System'}
                      {activeStudyTab === 'timesharing' && 'Multi-Tasking / Time-Sharing OS'}
                      {activeStudyTab === 'multiprocessing' && 'Multi-Processing Operating System'}
                    </h1>
                    <div className="h-1.5 w-20 bg-indigo-500 rounded-full mb-4"></div>
                    <p className="text-lg text-slate-300 leading-relaxed">
                      {activeStudyTab === 'batch' && 'Designed to handle large groups of similar jobs efficiently. Jobs are queued and executed one after another without direct user interaction during the process.'}
                      {activeStudyTab === 'multiprogramming' && 'Keeps multiple programs loaded in memory simultaneously. The core goal is to keep the CPU continuously occupied. The CPU switches context between programs as soon as one waits for I/O.'}
                      {activeStudyTab === 'timesharing' && 'A logical extension of multiprogramming. Each process runs in a round-robin schedule with a fixed time slice (quantum). Allows multiple users/tasks to share the processor smoothly.'}
                      {activeStudyTab === 'multiprocessing' && 'Utilizes two or more physical CPUs simultaneously to execute separate threads or processes. It increases system speed and provides hardware fault tolerance.'}
                    </p>
                  </div>

                  {/* Flow Diagram (CSS-built mock diagram) */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-lg">
                    <h3 className="text-sm font-bold text-indigo-400 mb-4 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Logical Core Workflow
                    </h3>
                    
                    {/* Dynamic Diagram depending on active study tab */}
                    {activeStudyTab === 'batch' && (
                      <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-4 text-xs font-mono text-center">
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg w-32 shadow-sm text-slate-300">
                          <p className="font-bold text-indigo-400">Users</p>
                          <p className="text-[10px] text-slate-500 mt-1">Submit Job 1, 2, n</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-indigo-500 hidden sm:block" />
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-lg w-36 text-emerald-300">
                          <p className="font-bold">Operator</p>
                          <p className="text-[10px] text-slate-400 mt-1">Groups similar jobs into Batches</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-indigo-500 hidden sm:block" />
                        <div className="bg-indigo-500/10 border border-indigo-500/30 p-3 rounded-lg w-32 text-indigo-300">
                          <p className="font-bold">CPU</p>
                          <p className="text-[10px] text-slate-400 mt-1">Executes Batch sequentially</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-indigo-500 hidden sm:block" />
                        <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-lg w-32 text-rose-300">
                          <p className="font-bold">Output</p>
                          <p className="text-[10px] text-slate-400 mt-1">Returned later</p>
                        </div>
                      </div>
                    )}

                    {activeStudyTab === 'multiprogramming' && (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-4 text-xs font-mono text-center">
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl w-44">
                          <p className="font-bold text-indigo-400 mb-2">Main Memory</p>
                          <div className="space-y-1.5">
                            <div className="bg-indigo-500/20 text-indigo-300 p-1.5 rounded border border-indigo-500/30">Job 1 (Active)</div>
                            <div className="bg-slate-800 text-slate-400 p-1.5 rounded">Job 2 (Ready)</div>
                            <div className="bg-slate-800 text-slate-400 p-1.5 rounded">Job 3 (Ready)</div>
                          </div>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                          <ChevronRight className="w-5 h-5 text-indigo-500 hidden sm:block" />
                          <span className="text-[10px] text-indigo-400 mt-1 font-semibold">I/O Wait?</span>
                          <span className="text-[9px] text-rose-400">Context Switch!</span>
                        </div>
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl w-36 h-28 flex flex-col justify-center text-emerald-300">
                          <p className="font-bold">CPU</p>
                          <p className="text-[10px] text-slate-400 mt-2">Always busy doing work. No idle blocks during I/O waits!</p>
                        </div>
                      </div>
                    )}

                    {activeStudyTab === 'timesharing' && (
                      <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-4 text-xs font-mono text-center">
                        <div className="relative p-4 bg-slate-900 border border-slate-800 rounded-xl w-48">
                          <p className="font-bold text-indigo-400 mb-2">Round-Robin Cycle</p>
                          <div className="flex justify-center items-center gap-1.5 text-[10px]">
                            <div className="bg-rose-500/20 text-rose-300 px-1.5 py-1 rounded">P1</div>
                            <span className="text-slate-600">→</span>
                            <div className="bg-amber-500/20 text-amber-300 px-1.5 py-1 rounded">P2</div>
                            <span className="text-slate-600">→</span>
                            <div className="bg-sky-500/20 text-sky-300 px-1.5 py-1 rounded">P3</div>
                          </div>
                          <p className="text-[9px] text-slate-500 mt-2">Preempts every T = 2s</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-indigo-500 hidden sm:block" />
                        <div className="bg-indigo-500/10 border border-indigo-500/30 p-4 rounded-xl w-40 text-indigo-300">
                          <p className="font-bold">Equal CPU Access</p>
                          <p className="text-[10px] text-slate-400 mt-2">Time Slice is distributed equally. Low response times.</p>
                        </div>
                      </div>
                    )}

                    {activeStudyTab === 'multiprocessing' && (
                      <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-4 text-xs font-mono text-center">
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg w-32 shadow-sm text-slate-300">
                          <p className="font-bold text-indigo-400">Shared RAM</p>
                          <p className="text-[10px] text-slate-500 mt-1">Common address space</p>
                        </div>
                        <div className="text-indigo-500 font-bold hidden sm:block">↔</div>
                        <div className="space-y-2">
                          <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-lg w-32 text-emerald-300">
                            <p className="font-bold">CPU 1 (Core A)</p>
                            <p className="text-[9px] text-slate-400">Registers & Cache</p>
                          </div>
                          <div className="bg-violet-500/10 border border-violet-500/30 p-2.5 rounded-lg w-32 text-violet-300">
                            <p className="font-bold">CPU 2 (Core B)</p>
                            <p className="text-[9px] text-slate-400">Registers & Cache</p>
                          </div>
                        </div>
                        <div className="text-indigo-500 font-bold hidden sm:block">→</div>
                        <div className="bg-indigo-500/10 border border-indigo-500/30 p-3 rounded-lg w-36 text-indigo-300">
                          <p className="font-bold">Fault Tolerance</p>
                          <p className="text-[10px] text-slate-400 mt-1">If CPU 1 crashes, CPU 2 continues executing!</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Advantages & Disadvantages Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-6">
                      <h4 className="text-base font-bold text-emerald-400 mb-3 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                        Advantages
                      </h4>
                      <ul className="space-y-3 text-slate-300 text-sm">
                        {activeStudyTab === 'batch' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Minimal Idle Time:</strong> Processes jobs continuously in sequences without waiting for manual human inputs.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Task Automation:</strong> Excellent for processing massive, repetitive batch flows (e.g. billing, payroll ledger checks).</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Bulk Throughput:</strong> High volumes can be fed to operators at scheduled low-traffic times.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'multiprogramming' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Superior CPU Utilization:</strong> CPU switches to run alternative processes instantly if a current task blocks for I/O.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>High System Throughput:</strong> Allows execution of multiple jobs per unit time concurrently.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Resource Efficiency:</strong> Shared physical CPU, memory, and devices are kept continuously busy.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'timesharing' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Fair Execution Shares:</strong> Every user and task receives an identical slice of processing power.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Minimized Idle Time:</strong> Rapid scheduling switches and round-robin prevent task blocks.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Reduced Software Duplication:</strong> Multiple terminals access the same server software copies safely.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'multiprocessing' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Hardware-level Speed:</strong> Increases processing throughput exponentially by leveraging parallel computation cores.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Fault Tolerance (Reliability):</strong> If an active processor core encounters a physical fault, load distributes to others without system crashes.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              <span><strong>Superb for Heavy Tasks:</strong> Ideal for calculation-heavy scientific processing, CAD simulations, rendering, or server-level databases.</span>
                            </li>
                          </>
                        )}
                      </ul>
                    </div>

                    <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-6">
                      <h4 className="text-base font-bold text-rose-400 mb-3 flex items-center gap-2">
                        <Trash2 className="w-5 h-5 text-rose-500" />
                        Disadvantages
                      </h4>
                      <ul className="space-y-3 text-slate-300 text-sm">
                        {activeStudyTab === 'batch' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Poor CPU Utilization:</strong> CPU stays locked and 100% idle when a job performs I/O operations. No other job can run!</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Increased Response Time:</strong> Long delays because jobs wait sequentially in operator storage.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>No Real-time Feedback:</strong> Developers cannot debug or interact with processes while running inside a batch.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'multiprogramming' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Highly Complex Architecture:</strong> Demands robust memory partitioning, scheduler algorithms, and job tracking logic.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Security Vulnerabilities:</strong> Processes running in shared space risk unauthorized data leaks.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Large RAM Dependency:</strong> Requires larger physically accessible RAM to keep many jobs in ready memory state.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'timesharing' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Lower Individual Reliability:</strong> If the central timesharing server crashes, it brings down all terminals instantly.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Data Communication Overhead:</strong> Sharing states and caching structures can create packet and communication conflicts.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Complex Resource Access:</strong> Multiple clients request read-write on files concurrently, necessitating complex file locking locks.</span>
                            </li>
                          </>
                        )}
                        {activeStudyTab === 'multiprocessing' && (
                          <>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Astronomical Hardware Costs:</strong> Placing multiple separate CPUs, system caches, and advanced boards scales expenses.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Extreme Kernel Design:</strong> Demands thread synchronization locks, cache coherency protocols, and cross-processor buses.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              <span><strong>Potential Core Starvation:</strong> Poor task allocation or locking overhead might leave cores hungry or idle.</span>
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Real-world Examples */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-white mb-3">Industry Real-world Examples:</h4>
                    <div className="flex flex-wrap gap-2">
                      {activeStudyTab === 'batch' && ['Payroll Generation', 'Credit Card Bill Processing', 'Daily Bank Transaction Reconciliation', 'Medical Insurance Claim Batches'].map(ex => (
                        <span key={ex} className="text-xs font-mono bg-slate-900 border border-slate-800 text-indigo-300 px-3 py-1.5 rounded-lg">{ex}</span>
                      ))}
                      {activeStudyTab === 'multiprogramming' && ['Enterprise Billing Systems', 'Ticketing Databases', 'Mainframe Server Terminals', 'Legacy ATM Controllers'].map(ex => (
                        <span key={ex} className="text-xs font-mono bg-slate-900 border border-slate-800 text-emerald-300 px-3 py-1.5 rounded-lg">{ex}</span>
                      ))}
                      {activeStudyTab === 'timesharing' && ['TSO (Time Sharing Option)', 'Windows Terminal Servers', 'Linux Multi-user SSH Servers', 'IBM VM/CMS Virtual Machines'].map(ex => (
                        <span key={ex} className="text-xs font-mono bg-slate-900 border border-slate-800 text-amber-300 px-3 py-1.5 rounded-lg">{ex}</span>
                      ))}
                      {activeStudyTab === 'multiprocessing' && ['High-Performance Computing Linux Clusters', 'Multi-core modern CPUs (Intel, AMD, ARM)', 'Enterprise Database Servers (Oracle, PGSQL)', '3D CGI Render Farms (Pixar Renderman)'].map(ex => (
                        <span key={ex} className="text-xs font-mono bg-slate-900 border border-slate-800 text-sky-300 px-3 py-1.5 rounded-lg">{ex}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          /* INTERACTIVE SIMULATOR LAB WINDOW */
          <div className="h-full flex flex-col xl:flex-row overflow-hidden" id="simulator-lab-window">
            
            {/* Left Column: Job Configuration & Parameters */}
            <div className="w-full xl:w-96 bg-slate-950 border-r border-slate-800 p-6 overflow-y-auto flex flex-col gap-6 shrink-0" id="lab-config-panel">
              
              {/* Core Parameters */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <Activity className="w-4 h-4" />
                  <span>1. Configure OS Environment</span>
                </div>
                
                <div className="space-y-3">
                  <label className="text-xs font-medium text-slate-400">Scheduling Mechanism</label>
                  <select 
                    id="select-os-type"
                    value={osType} 
                    onChange={(e) => setOsType(e.target.value as OSType)}
                    className="w-full text-sm bg-slate-900 border border-slate-700 hover:border-slate-600 focus:border-indigo-500 rounded-lg p-2.5 outline-none text-white font-semibold transition"
                  >
                    <option value="batch">Sequential Batch Operating System</option>
                    <option value="multiprogramming">Context-Switching Multiprogramming</option>
                    <option value="timesharing">Preemptive Round-Robin (Time-Sharing)</option>
                    <option value="multiprocessing">Parallel Multi-Processing</option>
                  </select>
                </div>

                {/* Conditional Parameter Inputs */}
                <AnimatePresence mode="popLayout">
                  {osType === 'timesharing' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2 bg-indigo-950/20 p-3 rounded-lg border border-indigo-500/20"
                    >
                      <div className="flex justify-between items-center text-xs text-indigo-300">
                        <span className="font-medium">Time Quantum slice:</span>
                        <span className="font-mono font-bold bg-indigo-500/30 px-2 py-0.5 rounded text-white">{timeQuantum} ticks</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="5" 
                        value={timeQuantum}
                        onChange={(e) => setTimeQuantum(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                      <p className="text-[10px] text-indigo-400/80 leading-snug">
                        Every process will run on the CPU for a maximum of {timeQuantum} ticks before being preempted.
                      </p>
                    </motion.div>
                  )}

                  {osType === 'multiprocessing' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3 bg-sky-950/20 p-3 rounded-lg border border-sky-500/20"
                    >
                      <label className="text-xs font-medium text-sky-300 block">Number of Parallel CPU cores:</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[2, 3].map(cores => (
                          <button
                            key={cores}
                            type="button"
                            onClick={() => setCpuCount(cores)}
                            className={`py-1.5 text-xs font-mono font-bold rounded-md border transition ${cpuCount === cores ? 'bg-sky-500/20 border-sky-500 text-white shadow' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-600'}`}
                          >
                            {cores} Processor Cores
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-sky-400/80 leading-snug">
                        Ready jobs are executed simultaneously on {cpuCount} separate CPU instances sharing memory.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Simulation Speed */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Simulation Tick Delay:</span>
                    <span className="font-mono font-bold">{simulationSpeed} ms</span>
                  </div>
                  <input 
                    type="range" 
                    min="150" 
                    max="1500" 
                    step="50"
                    value={simulationSpeed}
                    onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
                    className="w-full accent-slate-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Job Configuration */}
              <div className="space-y-4 pt-6 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <Layers className="w-4 h-4" />
                    <span>2. Process Memory Queue</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded font-mono text-slate-400 font-bold">{jobsConfig.length} Jobs</span>
                </div>

                {/* Job queue cards */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {jobsConfig.map((j) => (
                    <div 
                      key={j.id} 
                      className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${j.color.split(' ')[0]}`}></span>
                        <div>
                          <p className="font-bold text-white">{j.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            Burst: <span className="text-emerald-400">{j.burstTime}s</span>
                            {j.ioTriggerTime > 0 && (
                              <span> | I/O: {j.ioDuration}s at T-{j.ioTriggerTime}s</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteJob(j.id)}
                        disabled={isRunning}
                        className="text-slate-500 hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed p-1 transition"
                        title="Remove Job"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Custom Job Form */}
                <form onSubmit={handleAddJob} className="bg-slate-900/50 border border-slate-800 p-3.5 rounded-xl space-y-3">
                  <p className="text-xs font-semibold text-slate-300">Add Custom Processing Job</p>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold">Process Name / Task</label>
                    <input 
                      type="text"
                      maxLength={18}
                      placeholder="e.g. Job-E (Payroll)"
                      value={newJobName}
                      onChange={(e) => setNewJobName(e.target.value)}
                      disabled={isRunning}
                      className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded p-2 text-white font-mono outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">Burst Time</label>
                      <input 
                        type="number"
                        min="1"
                        max="10"
                        value={newJobBurst}
                        onChange={(e) => setNewJobBurst(Math.max(1, parseInt(e.target.value) || 1))}
                        disabled={isRunning}
                        className="w-full text-xs bg-slate-950 border border-slate-800 rounded p-2 text-white text-center font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">I/O After</label>
                      <input 
                        type="number"
                        min="0"
                        max={newJobBurst - 1}
                        value={newJobIOTrigger}
                        onChange={(e) => setNewJobIOTrigger(Math.max(0, Math.min(newJobBurst - 1, parseInt(e.target.value) || 0)))}
                        disabled={isRunning}
                        className="w-full text-xs bg-slate-950 border border-slate-800 rounded p-2 text-white text-center font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">I/O Burst</label>
                      <input 
                        type="number"
                        min="0"
                        max="5"
                        value={newJobIODuration}
                        onChange={(e) => setNewJobIODuration(Math.max(0, parseInt(e.target.value) || 0))}
                        disabled={isRunning}
                        className="w-full text-xs bg-slate-950 border border-slate-800 rounded p-2 text-white text-center font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isRunning || !newJobName.trim()}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-xs font-semibold text-white rounded-lg flex items-center justify-center space-x-1 shadow.sm transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Enlist to Queue</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Right Column: Live Board */}
            <div className="flex-1 bg-slate-900 p-6 overflow-y-auto flex flex-col gap-6" id="lab-simulation-pane">
              
              {/* Simulation Controls & Status */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-xl gap-4">
                <div className="flex items-center space-x-4">
                  <div className="bg-slate-900 px-3.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 block uppercase font-mono">System Clock</span>
                    <span className="text-xl font-extrabold text-indigo-400 font-mono tracking-tight">{tick}s</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`}></span>
                    <span className="text-xs font-semibold text-slate-300 font-mono">
                      {isRunning ? 'PROCESSOR BURSTING' : isCompleted ? 'SIMULATION FINISHED' : 'SIMULATION HALTED'}
                    </span>
                  </div>
                </div>

                {/* Control Actions */}
                <div className="flex items-center space-x-2">
                  <button
                    id="btn-os-reset"
                    onClick={resetSimulation}
                    className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg transition"
                    title="Reset Simulation"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    id="btn-os-step"
                    onClick={stepSimulation}
                    disabled={isRunning || isCompleted}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
                    title="Execute Single Clock Tick"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>Single Tick</span>
                  </button>
                  <button
                    id="btn-os-run"
                    onClick={() => setIsRunning(!isRunning)}
                    disabled={isCompleted}
                    className={`px-5 py-2 text-xs font-bold rounded-lg flex items-center space-x-1.5 shadow-md transition ${isRunning ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                    <span>{isRunning ? 'Pause Lab' : 'Start Simulation'}</span>
                  </button>
                </div>
              </div>

              {/* Lab Visualizers */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visualizer Queue/CPU states */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Ready queue block */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Main RAM: Ready Process Queue</h4>
                    
                    <div className="flex items-center space-x-2 min-h-[50px] bg-slate-900/40 p-3 rounded-lg border border-slate-800 overflow-x-auto">
                      {readyQueue.length === 0 ? (
                        <span className="text-xs text-slate-500 font-mono">Ready queue is currently empty. All jobs either running, waiting on I/O, or completed.</span>
                      ) : (
                        readyQueue.map((jobId, idx) => {
                          const job = jobs.find(j => j.id === jobId)!;
                          return (
                            <motion.div 
                              layoutId={`job-${job.id}`}
                              key={job.id} 
                              className={`flex-shrink-0 px-3 py-2 border rounded-lg flex items-center space-x-2 text-xs font-semibold ${job.color}`}
                            >
                              <span className="font-mono text-white">{job.name}</span>
                              <span className="text-[10px] bg-black/30 px-1.5 py-0.5 rounded font-bold text-slate-200">
                                {job.remainingTime}s left
                              </span>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* CPU Register Slots Visualizer */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Core CPU Processing Execution Plane</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeJobs.map((jobId, coreIdx) => {
                        const job = jobId ? jobs.find(j => j.id === jobId) : null;
                        const isCoreIdle = !job || job.state === 'io_wait';

                        return (
                          <div 
                            key={coreIdx} 
                            className={`p-4 rounded-xl border relative overflow-hidden transition-all duration-300 ${isCoreIdle ? 'bg-slate-900/20 border-slate-800 text-slate-500' : 'bg-slate-900 border-indigo-500/50 text-white shadow-lg shadow-indigo-500/5'}`}
                          >
                            {/* Processor core absolute indicator tag */}
                            <span className="absolute top-2 right-2 text-[9px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                              Core {coreIdx + 1}
                            </span>

                            <div className="flex items-center space-x-3">
                              <div className={`p-2 rounded-lg ${isCoreIdle ? 'bg-slate-800/50 text-slate-600' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                                <Cpu className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                                  {isCoreIdle ? 'Core Status: Idle' : 'Core Status: Bursting'}
                                </p>
                                {job ? (
                                  <div className="mt-1">
                                    <span className="text-base font-extrabold tracking-tight text-white">{job.name}</span>
                                    {job.state === 'io_wait' && (
                                      <span className="text-xs font-mono text-amber-500 font-bold block mt-0.5">Blocked on I/O wait...</span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs font-mono text-slate-600 block mt-1">Ready for instructions</span>
                                )}
                              </div>
                            </div>

                            {/* Simulated CPU Cache Register Details to make it "interesting" */}
                            <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[10px] font-mono">
                              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/50">
                                <span className="text-slate-500">ProgramCounter (PC):</span>
                                <span className="float-right text-indigo-400 font-bold">
                                  {job ? `0x00A${job.remainingTime}` : '0x0000'}
                                </span>
                              </div>
                              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/50">
                                <span className="text-slate-500">Accumulator (ACC):</span>
                                <span className="float-right text-emerald-400 font-bold">
                                  {job ? `0x${job.burstTime - job.remainingTime}FFF` : '0x0000'}
                                </span>
                              </div>
                              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/50">
                                <span className="text-slate-500">InstructionReg (IR):</span>
                                <span className="float-right text-amber-400 font-bold truncate max-w-[80px]">
                                  {job ? 'OP_BURST' : 'NOP'}
                                </span>
                              </div>
                              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/50">
                                <span className="text-slate-500">Core Cache (L1):</span>
                                <span className="float-right text-sky-400 font-bold">
                                  {job ? '98.4% Hit' : 'Empty'}
                                </span>
                              </div>
                            </div>

                            {/* CPU burst visual progress bar */}
                            {job && job.state !== 'io_wait' && (
                              <div className="mt-4 space-y-1">
                                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                                  <span>Burst Progress:</span>
                                  <span>{Math.round(((job.burstTime - job.remainingTime) / job.burstTime) * 100)}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                                    style={{ width: `${((job.burstTime - job.remainingTime) / job.burstTime) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* IO waiting blocks */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Input / Output (I/O) Device Interface</h4>
                    
                    {osType === 'batch' ? (
                      <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-800 text-xs text-slate-500 font-mono leading-relaxed">
                        ⚠️ <span className="text-amber-500 font-semibold">Batch OS Limitation:</span> Under a Batch OS, I/O requests occupy the core CPU. The CPU cannot swap to another program, so the computer stands completely locked and idle until that single job completes I/O!
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 min-h-[50px] bg-slate-900/40 p-3 rounded-lg border border-slate-800 overflow-x-auto">
                        {ioQueue.length === 0 ? (
                          <span className="text-xs text-slate-500 font-mono">No processes currently performing I/O.</span>
                        ) : (
                          ioQueue.map(jobId => {
                            const job = jobs.find(j => j.id === jobId)!;
                            return (
                              <div 
                                key={job.id} 
                                className="flex-shrink-0 px-3 py-2 border border-amber-500/30 bg-amber-500/10 text-amber-300 rounded-lg flex items-center space-x-2 text-xs font-semibold"
                              >
                                <span className="font-mono">{job.name}</span>
                                <span className="text-[10px] bg-amber-500/30 px-1.5 py-0.5 rounded font-bold text-white animate-pulse">
                                  I/O: {job.ioRemaining}s left
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>

                </div>

                {/* Right Analytics and Console (span 4) */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Realtime Metrics Dashboard */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Diagnostics</h4>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase font-mono">Processor Util</span>
                        <span className="text-lg font-bold text-emerald-400 font-mono tracking-tight">{cpuUtilizationPercent}%</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase font-mono">Throughput</span>
                        <span className="text-lg font-bold text-sky-400 font-mono tracking-tight">{throughput} <span className="text-[10px] text-slate-500">/s</span></span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 col-span-2">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase font-mono">Average Waiting Time (Ready state)</span>
                        <span className="text-lg font-bold text-indigo-400 font-mono tracking-tight">{avgWaitingTime} seconds</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 text-[10px] text-slate-400 border-t border-slate-800/80">
                      <div className="flex justify-between font-mono">
                        <span>Executed Jobs:</span>
                        <span className="font-bold text-white">{completedJobsCount} / {jobs.length}</span>
                      </div>
                      <div className="flex justify-between font-mono">
                        <span>CPU Cycles (Active / Total):</span>
                        <span className="font-bold text-white">{(totalCpuTicks - idleCpuTicks)} / {totalCpuTicks}</span>
                      </div>
                    </div>
                  </div>

                  {/* Console streaming logs */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5 flex flex-col h-[280px]">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Live Kernel System Log</h4>
                    
                    <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-2 pr-1" id="kernel-log-console">
                      {logs.map((log, index) => (
                        <div 
                          key={index} 
                          className={`p-1.5 rounded border leading-relaxed ${
                            log.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                            log.type === 'warning' ? 'bg-amber-500/5 border-amber-500/20 text-amber-400' :
                            log.type === 'error' ? 'bg-rose-500/5 border-rose-500/20 text-rose-400' :
                            'bg-slate-900/50 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span className="text-indigo-400 font-bold">[T+{log.tick}s]</span> {log.message}
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Gantt Timeline visualization */}
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5" id="gantt-chart-pane">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Gantt Chart & execution timeline</h4>
                  <span className="text-[10px] text-slate-500 font-mono">Each block represents 1 CPU second</span>
                </div>

                {ganttData.length === 0 ? (
                  <div className="h-16 flex items-center justify-center border border-dashed border-slate-800 rounded-lg text-slate-600 text-xs font-mono">
                    Timeline is generated live as the simulation runs.
                  </div>
                ) : (
                  <div className="space-y-2 overflow-x-auto pb-2">
                    {/* Gantt row for each CPU core */}
                    {Array.from({ length: activeJobs.length }).map((_, cpuIdx) => (
                      <div key={cpuIdx} className="flex items-center space-x-1 min-w-[600px]">
                        <span className="w-16 text-[10px] font-mono text-slate-500 font-bold flex-shrink-0">Core {cpuIdx + 1}:</span>
                        <div className="flex items-center space-x-0.5 flex-1">
                          {ganttData.map((data, idx) => {
                            const jobId = data.cpus[cpuIdx];
                            const job = jobId ? jobs.find(j => j.id === jobId) : null;
                            const isJobRunning = job && job.state !== 'io_wait';
                            
                            let blockBg = 'bg-slate-800/50 border-slate-800/80';
                            let label = 'Idle';
                            let tooltip = `T-${data.tick}: CPU Core ${cpuIdx+1} Idle`;

                            if (job) {
                              if (isJobRunning) {
                                blockBg = job.color;
                                label = job.name.substring(0, 5);
                                tooltip = `T-${data.tick}: ${job.name} (Running)`;
                              } else {
                                blockBg = 'bg-amber-500/20 border-amber-500/40 text-amber-300';
                                label = 'I/O Wait';
                                tooltip = `T-${data.tick}: ${job.name} blocked on CPU, waiting for I/O`;
                              }
                            }

                            return (
                              <div
                                key={idx}
                                className={`w-12 h-8 border text-[9px] font-mono rounded flex flex-col items-center justify-center font-bold overflow-hidden transition-all text-white/90 shrink-0 ${blockBg}`}
                                title={tooltip}
                              >
                                <span>{label}</span>
                                <span className="text-[7px] text-white/40">t-{data.tick}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
}
