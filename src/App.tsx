/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, Database, Network, BarChart, BookOpen, 
  Terminal, ShieldCheck, Layers, HelpCircle, GraduationCap,
  Sparkles, Code, Menu, X, ArrowLeft, ArrowRight, 
  Monitor, CheckCircle2, ChevronRight
} from 'lucide-react';
import { SubjectId, Subject } from './types';
import OSLab from './components/OSLab';
import OSStructureLab from './components/OSStructureLab';
import OSServicesLab from './components/OSServicesLab';
import OSInstallationLab from './components/OSInstallationLab';

const SUBJECT_CATALOG: Subject[] = [
  {
    id: 'os',
    title: 'Operating System',
    code: 'CS-301',
    shortDesc: 'CPU Scheduling & Memory Management',
    description: 'Master kernel-level task flows, context switching, quantum time slices, and parallel multiprocessing through step-by-step physical core execution.',
    icon: 'Cpu',
    color: 'from-emerald-600 to-teal-600 shadow-emerald-500/10 text-emerald-400',
    difficulty: 'Advanced'
  }
];

// Matrix rain component for authentic hacker backdrop
function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = "0101010101ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*()_+{}|:<>?[];,./";
    const charArr = chars.split("");
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize) + 1;
    const drops: number[] = Array(columns).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(8, 13, 28, 0.15)'; // Deep dark slate with custom transparency for trailing
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#10b981'; // Emerald-500
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = charArr[Math.floor(Math.random() * charArr.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        if (Math.random() > 0.98) {
          ctx.fillStyle = '#6ee7b7'; // brighter emerald on header char
        } else {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.18)'; // dimmed hacker-style opacity
        }

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none opacity-20"
      id="matrix-rain-canvas"
    />
  );
}

// Terminal emulator component that boots diagnostic strings
function TerminalBootSimulator() {
  const [lines, setLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const bootLogs = [
    "[$] guest-auth --init --identity=Meghraj_Patil",
    "[ OK ] Establishing secure socket link with CSE academic server...",
    "[ OK ] Mounting virtualization playground: /mnt/cslabcraft",
    "[ OK ] Preloading interactive hardware registers and core memory models...",
    "[ INFO ] Kernel compiler status: ACTIVE (Port: 3000)",
    "[ SUCCESS ] Loaded 1 academic discipline: OPERATING SYSTEM",
    "[ SUCCESS ] Loaded 1 sandbox simulator: TYPES OF OPERATING SYSTEM",
    "[$] mount -o ro /dev/subject_01 /workspace",
    "[ READY ] CS LabCraft sandbox environment is armed.",
    "[$] echo 'System decrypted! Click LETS START below to enter...'"
  ];

  useEffect(() => {
    if (currentIndex >= bootLogs.length) return;

    const timeout = setTimeout(() => {
      setLines(prev => [...prev, bootLogs[currentIndex]]);
      setCurrentIndex(prev => prev + 1);
    }, currentIndex === 0 ? 300 : Math.random() * 350 + 120);

    return () => clearTimeout(timeout);
  }, [currentIndex]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div 
      ref={containerRef}
      className="bg-slate-950/80 border border-emerald-500/20 rounded-xl p-5 font-mono text-xs text-emerald-400 h-60 overflow-y-auto shadow-2xl shadow-emerald-950/10 scrollbar-thin scrollbar-thumb-emerald-950 scrollbar-track-transparent leading-relaxed"
      id="hacker-terminal-logs"
    >
      <div className="flex items-center justify-between border-b border-emerald-950 pb-2 mb-3">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
        </div>
        <span className="text-[10px] text-emerald-500/60 uppercase tracking-widest font-bold">Secure Lab Terminal</span>
      </div>
      
      <div className="space-y-1.5">
        {lines.map((line, idx) => {
          let textClass = "text-emerald-400";
          if (line.startsWith("[ OK ]")) textClass = "text-emerald-400";
          else if (line.startsWith("[ INFO ]")) textClass = "text-indigo-400";
          else if (line.startsWith("[ SUCCESS ]")) textClass = "text-teal-400 font-medium";
          else if (line.startsWith("[ READY ]")) textClass = "text-amber-400 font-bold animate-pulse";
          else if (line.startsWith("[$]")) textClass = "text-slate-400";
          
          return (
            <div key={idx} className={`${textClass} flex items-start gap-1`}>
              <span className="select-none text-emerald-600/70">{"$"}</span>
              <span>{line}</span>
            </div>
          );
        })}
        {currentIndex < bootLogs.length && (
          <div className="flex items-center gap-1">
            <span className="text-emerald-600/70">{"$"}</span>
            <span className="w-2 h-4 bg-emerald-400 animate-pulse"></span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'subject_selection' | 'lab_selection' | 'lab_viewer'>('home');
  const [activeLabId, setActiveLabId] = useState<string>('types_of_os');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Reset viewport to top on transitions
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentScreen]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100" id="main-app-container">
      
      {/* Dynamic Render Flow based on Screen State */}
      {currentScreen === 'home' && (
        <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-slate-950 p-6 md:p-12" id="screen-hacker-home">
          <MatrixRain />
          
          {/* Cyber Top Header */}
          <div className="flex items-center justify-between max-w-7xl w-full mx-auto z-10 border-b border-emerald-500/10 pb-4">
            <div className="flex items-center space-x-2 font-mono">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              <span className="text-xs text-emerald-400 font-bold tracking-widest">SYSTEM // SECURE GATEWAY</span>
            </div>
            <div className="hidden sm:flex items-center space-x-3 text-[10px] font-mono text-emerald-500/50">
              <span>IP: 127.0.0.1</span>
              <span>•</span>
              <span>HOST: LOCALPORT_3000</span>
            </div>
          </div>

          {/* Centered Hacker UI Module */}
          <div className="max-w-2xl w-full mx-auto my-auto z-10 flex flex-col space-y-8 py-12">
            
            {/* Title Block with Glowing brackets */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 font-mono text-xs tracking-wider animate-pulse mb-2">
                <Terminal className="w-3.5 h-3.5" />
                <span>CS LABCRAFT TERMINAL INTERFACE v1.4</span>
              </div>
              
              <h1 className="font-sans font-black text-5xl md:text-7xl text-white tracking-tight leading-none filter drop-shadow-[0_0_20px_rgba(16,185,129,0.25)]">
                CS Lab<span className="text-emerald-400 font-mono font-light">Craft</span>
              </h1>
              <p className="text-slate-400 text-sm md:text-base max-w-md mx-auto font-sans leading-relaxed">
                Interactive computer science lab simulator configured with beautiful state diagnostics, timelines, and study material.
              </p>
            </div>

            {/* Terminal logs panel */}
            <TerminalBootSimulator />

            {/* Glowing CTA Button */}
            <div className="flex flex-col items-center justify-center pt-2">
              <button
                id="btn-lets-start"
                onClick={() => setCurrentScreen('subject_selection')}
                className="w-full max-w-xs py-4 bg-emerald-500 text-slate-950 font-sans font-extrabold tracking-widest uppercase rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 hover:shadow-emerald-400/40 hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group cursor-pointer text-center text-sm md:text-base border border-emerald-300/30"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <span>Let's Start</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </span>
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-400 to-teal-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </button>
              
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-4">
                Created By Meghraj Patil
              </span>
            </div>

          </div>

          {/* Cyber Bottom Footer */}
          <div className="max-w-7xl w-full mx-auto z-10 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-slate-500 gap-4 border-t border-emerald-500/10 pt-4">
            <p>© 2026 CS LabCraft Academics.</p>
            <p>Savitribai Phule Pune University • Computer Science</p>
          </div>
        </div>
      )}

      {currentScreen === 'subject_selection' && (
        <div className="min-h-screen flex flex-col bg-slate-950" id="screen-subject-selection">
          
          {/* Breadcrumb Navigation Header */}
          <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur px-6 py-4" id="subj-header">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <button 
                onClick={() => setCurrentScreen('home')}
                className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK TO TERMINAL</span>
              </button>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-500">
                <span className="text-emerald-400">Home</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white font-bold">Subject Selection</span>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-16 flex flex-col justify-center" id="subj-main">
            <div className="space-y-3 mb-10 text-center md:text-left">
              <span className="text-xs font-bold text-indigo-400 tracking-widest font-mono uppercase">
                CSE Core Curriculum
              </span>
              <h2 className="font-sans font-extrabold text-3xl md:text-4xl text-white tracking-tight">
                Select Your Study Subject
              </h2>
              <p className="text-slate-400 text-sm max-w-xl">
                Open active subjects to enter corresponding physical simulation yards, verify register structures, and review engineering guides.
              </p>
            </div>

            {/* Single Subject Card as requested: "Operating System" */}
            <div className="grid md:grid-cols-2 gap-8 items-start">
              
              {/* Active Operating System Subject Card */}
              <div 
                onClick={() => setCurrentScreen('lab_selection')}
                className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-8 cursor-pointer transition-all duration-300 group shadow-lg shadow-indigo-950/10 hover:shadow-indigo-500/5 relative overflow-hidden"
              >
                {/* Glowing subtle top border gradient */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-indigo-500"></div>

                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                    <Cpu className="w-7 h-7" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 uppercase tracking-widest">
                    CS-301
                  </span>
                </div>

                <h3 className="text-2xl font-sans font-extrabold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                  Operating System
                </h3>
                
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Verify master scheduling queues, context switching speeds, multi-processor job balancing, and study batch/sharing models.
                </p>

                <div className="border-t border-slate-800/80 pt-6 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-slate-400 font-bold">1 Sandbox Lab Available</span>
                  </div>
                  <span className="text-rose-400 font-bold px-2 py-0.5 bg-rose-500/5 border border-rose-500/10 rounded">
                    Advanced
                  </span>
                </div>

                {/* Hover arrow button indicator */}
                <div className="mt-6 flex items-center justify-end">
                  <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-400 group-hover:text-emerald-300">
                    <span>Open Subject Labs</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>

              </div>

              {/* Locked Placeholders to visual balance the screen but keep focus strictly on the OS Subject */}
              <div className="bg-slate-900/40 border border-slate-800/50 rounded-2xl p-8 opacity-40 select-none cursor-not-allowed flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-start justify-between mb-6">
                    <div className="p-3 bg-slate-800 text-slate-600 rounded-xl">
                      <Database className="w-7 h-7" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">CS-202</span>
                  </div>
                  <h3 className="text-xl font-sans font-bold text-slate-500 mb-2">DBMS & Relational Algebra</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Interactive SQL execution plans, schema design rules, relational algebra structures and animated table joins.
                  </p>
                </div>
                <div className="border-t border-slate-800/30 pt-6 mt-6 flex items-center justify-between text-xs text-slate-600 font-mono">
                  <span>No Labs Active</span>
                  <span>Coming Soon</span>
                </div>
              </div>

            </div>

          </main>

          {/* Academic Footer */}
          <footer className="bg-slate-950 border-t border-slate-800/50 px-8 py-5 text-xs text-slate-500 font-mono" id="subj-footer">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-slate-500">Created By Meghraj Patil • Student Admin Node</span>
              <span>Savitribai Phule Pune University</span>
            </div>
          </footer>

        </div>
      )}

      {currentScreen === 'lab_selection' && (
        <div className="min-h-screen flex flex-col bg-slate-950" id="screen-lab-selection">
          
          {/* Breadcrumb Navigation Header */}
          <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur px-6 py-4" id="lab-sel-header">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <button 
                onClick={() => setCurrentScreen('subject_selection')}
                className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK TO SUBJECTS</span>
              </button>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-500">
                <span className="text-slate-400">Home</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-400">Operating System</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white font-bold">Labs List</span>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 flex flex-col justify-center" id="lab-sel-main">
            <div className="space-y-2 mb-10 text-center md:text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 tracking-widest font-mono uppercase justify-center md:justify-start">
                <Cpu className="w-4 h-4" />
                <span>Operating System Labs Curriculum</span>
              </div>
              <h2 className="font-sans font-extrabold text-3xl md:text-4xl text-white tracking-tight">
                Select Laboratory Experiment
              </h2>
              <p className="text-slate-400 text-sm max-w-xl">
                Choose from the available interactive sandbox labs curated directly from the Savitribai Phule Pune University course slides.
              </p>
            </div>

            {/* Multiple Lab Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* LAB-01 */}
              <div 
                onClick={() => {
                  setActiveLabId('types_of_os');
                  setCurrentScreen('lab_viewer');
                }}
                className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-6 cursor-pointer transition-all duration-300 group shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-slate-950 text-emerald-400 border border-emerald-500/20 rounded">
                      LAB-01 // ACTIVE
                    </span>
                  </div>
                  <h3 className="text-xl font-sans font-extrabold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                    Types of Operating System
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">
                    Simulate and study ready queues across Batch, Multiprogramming, Time-sharing (Round Robin), and Multiprocessing models.
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Interactive Scheduler Ticks</span>
                  <span className="flex items-center gap-1 text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">
                    <span>Launch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* LAB-02 */}
              <div 
                onClick={() => {
                  setActiveLabId('os_structures');
                  setCurrentScreen('lab_viewer');
                }}
                className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 cursor-pointer transition-all duration-300 group shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-slate-950 text-indigo-400 border border-indigo-500/20 rounded">
                      LAB-02 // ACTIVE
                    </span>
                  </div>
                  <h3 className="text-xl font-sans font-extrabold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                    Operating System Structures
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">
                    Study and trigger packets within Simple MS-DOS, Monolithic (Linux), Layered system rings, and Microkernel (MINIX) structures.
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Memory Isolation Trace</span>
                  <span className="flex items-center gap-1 text-indigo-400 font-bold group-hover:translate-x-1 transition-transform">
                    <span>Launch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* LAB-03 */}
              <div 
                onClick={() => {
                  setActiveLabId('os_services');
                  setCurrentScreen('lab_viewer');
                }}
                className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-6 cursor-pointer transition-all duration-300 group shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-500 to-emerald-500"></div>
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2 bg-sky-500/10 rounded-xl border border-sky-500/20 text-sky-400">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-slate-950 text-sky-400 border border-sky-500/20 rounded">
                      LAB-03 // ACTIVE
                    </span>
                  </div>
                  <h3 className="text-xl font-sans font-extrabold text-white mb-2 group-hover:text-sky-400 transition-colors">
                    Operating System Services
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">
                    Map the 9 fundamental OS service rings and play the Slide 74 interactive activity matcher for automated coursework credit.
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Interactive Activity Matcher</span>
                  <span className="flex items-center gap-1 text-sky-400 font-bold group-hover:translate-x-1 transition-transform">
                    <span>Launch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* LAB-04 */}
              <div 
                onClick={() => {
                  setActiveLabId('os_installation');
                  setCurrentScreen('lab_viewer');
                }}
                className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 rounded-2xl p-6 cursor-pointer transition-all duration-300 group shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
                      <Monitor className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-slate-950 text-blue-400 border border-blue-500/20 rounded">
                      LAB-04 // ACTIVE
                    </span>
                  </div>
                  <h3 className="text-xl font-sans font-extrabold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    Installation of Operating system
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">
                    Practice Windows 11 installation setup with Rufus bootable USB creation, UEFI BIOS / Boot Manager configuration, and disk partitioning.
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Windows 11 OS Setup Simulator</span>
                  <span className="flex items-center gap-1 text-blue-400 font-bold group-hover:translate-x-1 transition-transform">
                    <span>Launch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

            </div>

          </main>

          {/* Academic Footer */}
          <footer className="bg-slate-950 border-t border-slate-800/50 px-8 py-5 text-xs text-slate-500 font-mono" id="lab-sel-footer">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-slate-500">Created By Meghraj Patil • Student Admin Node</span>
              <span>Savitribai Phule Pune University</span>
            </div>
          </footer>

        </div>
      )}

      {currentScreen === 'lab_viewer' && (() => {
        const labInfo = {
          types_of_os: {
            title: 'Types of Operating System',
            code: 'CS-301 // Lab-01',
            desc: 'Use the sliders in the playground to adjust tick rates, configure ready queue jobs with IO states, and step/run CPU queues!'
          },
          os_structures: {
            title: 'Operating System Structures',
            code: 'CS-301 // Lab-02',
            desc: 'Interact with Simple MS-DOS, Monolithic, Layered rings, and Microkernel structures. Trigger requests and test memory privileges!'
          },
          os_services: {
            title: 'Operating System Services',
            code: 'CS-301 // Lab-03',
            desc: 'Learn the 9 fundamental OS services and play the interactive matcher game to match Slide 74 real-world activities!'
          },
          os_installation: {
            title: 'Installation of Operating system',
            code: 'CS-301 // Lab-04',
            desc: 'Simulate Rufus bootable media creation, UEFI BIOS boot priority, and Windows 11 disk partitioning installer step-by-step!'
          }
        }[activeLabId as 'types_of_os' | 'os_structures' | 'os_services' | 'os_installation'] || {
          title: 'Operating System Lab',
          code: 'CS-301',
          desc: 'Interactive lab sandbox environment.'
        };

        return (
          <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100" id="screen-lab-viewer">
            
            {/* Header breadcrumbs */}
            <header className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800/80 z-30" id="lab-viewer-header">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setCurrentScreen('lab_selection')}
                  className="flex items-center justify-center p-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                  title="Back to Labs"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-slate-500">
                  <span className="cursor-pointer hover:text-slate-300" onClick={() => setCurrentScreen('home')}>Home</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="cursor-pointer hover:text-slate-300" onClick={() => setCurrentScreen('subject_selection')}>Operating System</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="cursor-pointer hover:text-slate-300" onClick={() => setCurrentScreen('lab_selection')}>Labs</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-emerald-400 font-bold">{labInfo.title}</span>
                </div>
                <div className="md:hidden flex items-center space-x-2">
                  <span className="font-sans font-bold text-white text-sm">{labInfo.title}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest hidden sm:inline">SAVITRIBAI PHULE PUNE UNIVERSITY</span>
                <button 
                  id="btn-mobile-menu"
                  onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                  className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded"
                >
                  {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </header>

            {/* Main Work Layout */}
            <div className="flex flex-1 flex-row relative">
              
              {/* Sidebar Container */}
              <aside 
                id="navigation-sidebar"
                className={`fixed inset-y-0 left-0 transform ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:flex flex-col w-80 bg-slate-950 border-r border-slate-800/80 z-20 transition-transform duration-300 ease-in-out shrink-0`}
              >
                {/* Brand header */}
                <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="font-sans font-black tracking-tight text-white text-base flex items-center gap-1.5">
                        CS LabCraft
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      </h1>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold mt-0.5">Engineering Academics</p>
                    </div>
                  </div>
                </div>

                {/* Sidebar Active Lab navigation info */}
                <div className="flex-1 px-4 py-6 overflow-y-auto space-y-6">
                  <div className="space-y-3">
                    <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                      Current Lab Experiment
                    </span>
                    
                    <div className="px-3 py-2 bg-slate-900/60 border border-emerald-500/20 rounded-xl">
                      <div className="flex items-center gap-2 mb-1">
                        <Cpu className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold text-white font-sans">{labInfo.title}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                        {labInfo.code}
                      </p>
                    </div>

                    <button 
                      onClick={() => setCurrentScreen('lab_selection')}
                      className="w-full py-2.5 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
                      <span>Change Lab Experiment</span>
                    </button>
                  </div>

                  {/* Practice environment instructions */}
                  <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs text-white font-bold">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Practice Environment</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                      {labInfo.desc}
                    </p>
                  </div>
                </div>

                {/* Meghraj Patil student profile badge */}
                <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
                  <div className="flex items-center space-x-3 p-2 bg-slate-900 border border-slate-800/80 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-xs text-white shadow shadow-emerald-500/20">
                      MP
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">Meghraj Patil</span>
                      <span className="text-[9px] text-slate-500 font-mono">Student Admin Node</span>
                    </div>
                  </div>
                </div>

              </aside>

              {/* Content Arena with our beautiful OSLab simulator */}
              <main className="flex-1 flex flex-col min-w-0 bg-slate-900" id="main-content-viewport">
                <div className="flex-1 overflow-y-auto">
                  {activeLabId === 'types_of_os' && <OSLab />}
                  {activeLabId === 'os_structures' && <OSStructureLab />}
                  {activeLabId === 'os_services' && <OSServicesLab />}
                  {activeLabId === 'os_installation' && <OSInstallationLab />}
                </div>

                {/* Global beautiful styled footer dedicated to Meghraj Patil */}
                <footer className="bg-slate-950 border-t border-slate-800/80 px-8 py-5 text-xs text-slate-500 font-mono tracking-tight" id="global-branded-footer">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-7xl mx-auto">
                    
                    <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 hidden sm:block">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-sans text-slate-400 font-bold text-sm">
                          CS LabCraft <span className="text-slate-700 font-normal">|</span> Computer Science Virtual Academics
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-0.5">
                          Physical execution blocks demonstrating processors, scheduler ready queues, IO intervals, and memory management modules.
                        </p>
                      </div>
                    </div>

                    <div className="text-center md:text-right flex flex-col items-center md:items-end">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm font-sans">
                        <span>Created By Meghraj Patil</span>
                        <Code className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 font-mono">
                        Computer Science & Engineering &copy; 2026. Savitribai Phule Pune University.
                      </p>
                    </div>

                  </div>
                </footer>

              </main>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
