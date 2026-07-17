/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Play, RotateCcw, Award, Code, Activity, HelpCircle, Shuffle, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SortState {
  array: number[];
  comparing: number[];
  swapping: number[];
  sortedIndices: number[];
}

export default function DSALab() {
  const [arraySize, setArraySize] = useState<number>(12);
  const [array, setArray] = useState<number[]>([]);
  const [algorithm, setAlgorithm] = useState<'bubble' | 'selection'>('bubble');
  const [isRunning, setIsRunning] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(500); // ms
  
  // Animation queue state
  const [stepIndex, setStepIndex] = useState(0);
  const [steps, setSteps] = useState<{ type: 'compare' | 'swap' | 'sorted'; indices: number[]; array: number[] }[]>([]);
  
  // Analytics
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);

  // Initialize random array
  useEffect(() => {
    generateRandomArray();
  }, [arraySize, algorithm]);

  const generateRandomArray = () => {
    const newArr = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 85) + 15);
    setArray(newArr);
    setIsRunning(false);
    setStepIndex(0);
    setSteps([]);
    setComparisons(0);
    setSwaps(0);
  };

  const generateSortSteps = () => {
    const temp = [...array];
    const n = temp.length;
    const generatedSteps: typeof steps = [];
    let localComparisons = 0;
    let localSwaps = 0;

    if (algorithm === 'bubble') {
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          // Compare step
          generatedSteps.push({ type: 'compare', indices: [j, j + 1], array: [...temp] });
          if (temp[j] > temp[j + 1]) {
            // Swap step
            const t = temp[j];
            temp[j] = temp[j + 1];
            temp[j + 1] = t;
            generatedSteps.push({ type: 'swap', indices: [j, j + 1], array: [...temp] });
          }
        }
      }
    } else {
      // Selection Sort
      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
          generatedSteps.push({ type: 'compare', indices: [j, minIdx], array: [...temp] });
          if (temp[j] < temp[minIdx]) {
            minIdx = j;
          }
        }
        if (minIdx !== i) {
          const t = temp[i];
          temp[i] = temp[minIdx];
          temp[minIdx] = t;
          generatedSteps.push({ type: 'swap', indices: [i, minIdx], array: [...temp] });
        }
      }
    }

    setSteps(generatedSteps);
    setStepIndex(0);
    return generatedSteps;
  };

  // Play simulation loop
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    
    if (isRunning) {
      let currentSteps = steps;
      if (steps.length === 0) {
        currentSteps = generateSortSteps();
      }

      timer = setInterval(() => {
        if (stepIndex < currentSteps.length) {
          const step = currentSteps[stepIndex];
          setArray(step.array);
          
          if (step.type === 'compare') {
            setComparisons(prev => prev + 1);
          } else if (step.type === 'swap') {
            setSwaps(prev => prev + 1);
          }

          setStepIndex(prev => prev + 1);
        } else {
          setIsRunning(false);
          if (timer) clearInterval(timer);
        }
      }, simulationSpeed);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, stepIndex, steps, simulationSpeed]);

  const handleStepForward = () => {
    let currentSteps = steps;
    if (steps.length === 0) {
      currentSteps = generateSortSteps();
    }

    if (stepIndex < currentSteps.length) {
      const step = currentSteps[stepIndex];
      setArray(step.array);
      
      if (step.type === 'compare') {
        setComparisons(prev => prev + 1);
      } else if (step.type === 'swap') {
        setSwaps(prev => prev + 1);
      }

      setStepIndex(prev => prev + 1);
    }
  };

  // Fetch colors for array bar rendering
  const getBarColor = (index: number): string => {
    if (stepIndex === 0) return 'bg-indigo-500';
    if (stepIndex >= steps.length && steps.length > 0) return 'bg-emerald-500';

    const currentStep = steps[stepIndex - 1];
    if (currentStep) {
      if (currentStep.indices.includes(index)) {
        return currentStep.type === 'compare' ? 'bg-amber-400 border-amber-300' : 'bg-rose-500 border-rose-400';
      }
    }
    return 'bg-indigo-500/80';
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100" id="dsa-lab-root">
      {/* Subject Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <BarChart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Algorithms Lab: Sorting & Time Complexities
              <span className="text-xs bg-indigo-500/20 text-indigo-300 font-normal px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                Course: CS-201
              </span>
            </h2>
            <p className="text-xs text-slate-400">Step-by-step visual swap traces demonstrating spatial sorting algorithms and Big-O efficiency metrics</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col xl:flex-row">
        
        {/* Left Control Column */}
        <div className="w-full xl:w-96 bg-slate-950 border-r border-slate-800 p-6 overflow-y-auto flex flex-col gap-6" id="dsa-controls-side">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Algorithm Dashboard</h3>
            
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-400">Sorting Method</label>
              <select
                id="select-algo"
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as any)}
                disabled={isRunning}
                className="w-full text-sm bg-slate-900 border border-slate-700 hover:border-slate-600 focus:border-indigo-500 rounded-lg p-2.5 outline-none text-white font-semibold transition disabled:opacity-50"
              >
                <option value="bubble">Bubble Sort (O(N²))</option>
                <option value="selection">Selection Sort (O(N²))</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Array Density (Bars):</span>
                <span className="font-mono font-bold">{arraySize} elements</span>
              </div>
              <input 
                type="range" 
                min="8" 
                max="24" 
                value={arraySize}
                onChange={(e) => setArraySize(parseInt(e.target.value))}
                disabled={isRunning}
                className="w-full accent-indigo-500 cursor-pointer disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Delay step:</span>
                <span className="font-mono font-bold">{simulationSpeed} ms</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="1000" 
                step="50"
                value={simulationSpeed}
                onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
                className="w-full accent-slate-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-800">
            <button
              id="btn-algo-shuffle"
              onClick={generateRandomArray}
              disabled={isRunning}
              className="py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition text-white"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle Array</span>
            </button>
            <button
              id="btn-algo-step"
              onClick={handleStepForward}
              disabled={isRunning || (stepIndex >= steps.length && steps.length > 0)}
              className="py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition text-white disabled:opacity-50"
            >
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Single Step</span>
            </button>
            <button
              id="btn-algo-play"
              onClick={() => setIsRunning(!isRunning)}
              disabled={stepIndex >= steps.length && steps.length > 0}
              className="col-span-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1.5 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{isRunning ? 'Pause execution' : 'Start Sort Loop'}</span>
            </button>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-2 text-slate-400 mt-auto">
            <div className="font-bold text-white flex items-center gap-1.5 text-xs mb-1">
              <Code className="w-4 h-4 text-indigo-400" />
              Big-O Metrics:
            </div>
            <div className="space-y-1 font-mono text-[10px] leading-snug">
              <div>Worst Case: <span className="text-rose-400">O(N²)</span></div>
              <div>Average Case: <span className="text-rose-400">O(N²)</span></div>
              <div>Best Case: <span className="text-emerald-400">O(N)</span></div>
              <div>Space Complexity: <span className="text-emerald-400">O(1) Auxiliary</span></div>
            </div>
          </div>
        </div>

        {/* Right Graphical Arena */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col gap-6" id="dsa-graphical-arena">
          
          {/* Main Visualizer Stage */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between h-[360px] relative overflow-hidden shadow-lg shadow-black/40">
            <div className="absolute top-3 left-4 text-[10px] font-mono text-indigo-400 font-bold tracking-widest uppercase flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>Dynamic Array State</span>
            </div>

            {/* Render Bars */}
            <div className="flex-1 flex items-end justify-center gap-2 px-4 pb-4 pt-10">
              {array.map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center">
                  <div 
                    className={`w-full rounded-t-lg border-t transition-all duration-150 ${getBarColor(idx)}`}
                    style={{ height: `${val * 2.2}px` }}
                  />
                  <span className="text-[10px] font-mono font-bold mt-2 text-slate-500">{val}</span>
                </div>
              ))}
            </div>

            {/* Legend guide */}
            <div className="flex justify-center items-center gap-6 text-[10px] font-mono border-t border-slate-800 pt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-indigo-500 rounded"></div>
                <span className="text-slate-400">Unsorted node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-amber-400 rounded"></div>
                <span className="text-slate-400">Comparing indexes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-rose-500 rounded"></div>
                <span className="text-slate-400">Swapping active values</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-emerald-500 rounded"></div>
                <span className="text-slate-400">Sorted sorted state</span>
              </div>
            </div>
          </div>

          {/* Analytics Counter Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">Total Comparisons</span>
                <span className="text-2xl font-extrabold text-white font-mono">{comparisons}</span>
              </div>
              <HelpCircle className="w-8 h-8 text-slate-700" />
            </div>
            
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">Array Swaps (Writes)</span>
                <span className="text-2xl font-extrabold text-white font-mono">{swaps}</span>
              </div>
              <Award className="w-8 h-8 text-slate-700" />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
