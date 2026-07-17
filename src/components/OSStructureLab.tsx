/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Layers, Play, RotateCcw, ShieldAlert, ShieldCheck, 
  HelpCircle, ChevronRight, Cpu, ArrowDown, ArrowUp, AlertOctagon, RefreshCw, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type StructureType = 'simple' | 'monolithic' | 'layered' | 'microkernel';

interface LogEntry {
  time: string;
  text: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

export default function OSStructureLab() {
  const [structure, setStructure] = useState<StructureType>('simple');
  const [activeTab, setActiveTab] = useState<'study' | 'playground'>('playground');
  const [simState, setSimState] = useState<'idle' | 'traversing' | 'bug_crashed' | 'completed'>('idle');
  const [activeLayerIndex, setActiveLayerIndex] = useState<number | null>(null);
  const [isBugged, setIsBugged] = useState(false);
  const [flowDirection, setFlowDirection] = useState<'down' | 'up'>('down');
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Simple Structure Layers (MS-DOS - Page 42)
  const simpleLayers = [
    { name: 'Application Program', desc: 'User-level software (Word, Paint, etc.)', color: 'bg-emerald-500 border-emerald-600 text-slate-950' },
    { name: 'Resident System Programs', desc: 'Permanently loaded memory services', color: 'bg-emerald-400/80 border-emerald-500/50 text-slate-950' },
    { name: 'MS-DOS Device Drivers', desc: 'Controls physical hardware components', color: 'bg-emerald-300/60 border-emerald-400/40 text-slate-900' },
    { name: 'ROM BIOS Device Drivers', desc: 'Hardware-level BIOS interfaces', color: 'bg-emerald-200/40 border-emerald-300/30 text-emerald-100' }
  ];

  // Monolithic Structure (Linux/Unix - Page 48)
  const monolithicLayers = [
    { name: 'Applications (User Space)', type: 'unprivileged', desc: 'Unprivileged Mode apps running isolated', color: 'bg-indigo-500 border-indigo-600 text-white' },
    { name: 'System Call Boundary', type: 'boundary', desc: 'Boundary crossing into privileged space', color: 'bg-rose-500/20 border-rose-500/40 text-rose-300 border-dashed' },
    { name: 'Monolithic Kernel (Privileged Mode)', type: 'privileged', desc: 'File Systems, Memory, Networks, Process Mgmt, Drivers in ONE space', color: 'bg-indigo-950 border-indigo-800 text-indigo-200' },
    { name: 'Hardware', type: 'hardware', desc: 'Physical CPUs, memory boards', color: 'bg-slate-800 border-slate-700 text-slate-300' }
  ];

  // Layered Structure (Windows - Page 53)
  const layeredLayers = [
    { name: 'Layer N: User Interface', desc: 'Outer shell facing the user', color: 'bg-sky-500 border-sky-600 text-slate-950' },
    { name: 'Layer 2: File System & Networks', desc: 'Intermediate services', color: 'bg-sky-400 border-sky-500 text-slate-950' },
    { name: 'Layer 1: Device Drivers', desc: 'Translates kernel requests', color: 'bg-sky-300 border-sky-400 text-slate-950' },
    { name: 'Layer 0: Hardware', desc: 'Core physical execution unit', color: 'bg-sky-950 border-sky-800 text-sky-200' }
  ];

  // Microkernel Structure (MINIX - Page 57)
  const microkernelLayers = [
    { name: 'Application Programs', type: 'user', desc: 'User-space programs', color: 'bg-teal-500 border-teal-600 text-slate-950' },
    { name: 'User-Space Servers (MM, Drivers, FS)', type: 'servers', desc: 'Device drivers, Filesystems run safely in user space', color: 'bg-teal-600/30 border-teal-500/40 text-teal-300' },
    { name: 'Basic Microkernel operations', type: 'microkernel', desc: 'IPC, essential task schedules only', color: 'bg-teal-950 border-teal-800 text-teal-200' },
    { name: 'Hardware', type: 'hardware', desc: 'Physical motherboard & CPUs', color: 'bg-slate-800 border-slate-700 text-slate-300' }
  ];

  const addLog = (text: string, type: LogEntry['type'] = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [{ time, text, type }, ...prev]);
  };

  useEffect(() => {
    resetSimulation();
  }, [structure]);

  const resetSimulation = () => {
    setSimState('idle');
    setActiveLayerIndex(null);
    setFlowDirection('down');
    setIsBugged(false);
    setLogs([{ 
      time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
      text: `Initialized ${structure.toUpperCase()} Operating System layout. Ready for request routing.`, 
      type: 'info' 
    }]);
  };

  const triggerRequestSimulation = () => {
    if (simState === 'traversing') return;
    setSimState('traversing');
    setFlowDirection('down');
    
    let currentIdx = 0;
    addLog(`User issued command 'Read File'. Generating system packet request...`, 'info');

    const interval = setInterval(() => {
      if (structure === 'simple') {
        // Simple Structure Flow
        if (currentIdx < simpleLayers.length) {
          setActiveLayerIndex(currentIdx);
          
          if (currentIdx === 0) {
            addLog(`Request initiated at Application layer.`, 'info');
          } else if (currentIdx === 1) {
            addLog(`Bypassing protection boundaries. Accessing Resident System Programs.`, 'warn');
          } else if (currentIdx === 2) {
            addLog(`Invoking MS-DOS Device Drivers directly! (No protection separation)`, 'warn');
          } else if (currentIdx === 3) {
            addLog(`BIOS driver executes physical motherboard interrupts. Success!`, 'success');
          }
          currentIdx++;
        } else {
          clearInterval(interval);
          setSimState('completed');
          setActiveLayerIndex(null);
          addLog(`Request completed! Return values delivered to Application. (Notice lack of security boundaries!)`, 'success');
        }

      } else if (structure === 'monolithic') {
        // Monolithic Structure Flow
        if (currentIdx < monolithicLayers.length) {
          setActiveLayerIndex(currentIdx);
          
          if (currentIdx === 0) {
            addLog(`Application processes request in User Space (Unprivileged Mode).`, 'info');
          } else if (currentIdx === 1) {
            addLog(`Crossing System Call Boundary to enter Kernel Space (Privileged Mode).`, 'info');
          } else if (currentIdx === 2) {
            if (isBugged) {
              setSimState('bug_crashed');
              setActiveLayerIndex(2);
              addLog(`CRITICAL ERROR: Bug detected in filesystem routine! Sharing memory space crashed entire monolithic kernel!`, 'error');
              clearInterval(interval);
              return;
            } else {
              addLog(`Filesystem routine inside Monolithic Kernel coordinates process execution. Very fast communication!`, 'info');
            }
          } else if (currentIdx === 3) {
            addLog(`Hardware executes requested instructions successfully.`, 'success');
          }
          currentIdx++;
        } else {
          clearInterval(interval);
          setSimState('completed');
          setActiveLayerIndex(null);
          addLog(`Monolithic request completed smoothly. Fast and high performance!`, 'success');
        }

      } else if (structure === 'layered') {
        // Layered Structure Flow
        if (flowDirection === 'down') {
          if (currentIdx < layeredLayers.length) {
            setActiveLayerIndex(currentIdx);
            addLog(`Traversing Layer ${layeredLayers.length - 1 - currentIdx}: ${layeredLayers[currentIdx].name}`, 'info');
            currentIdx++;
          } else {
            // Reached bottom, head back up!
            setFlowDirection('up');
            currentIdx = layeredLayers.length - 1;
            addLog(`Hardware executed task. Returning result upwards through layers...`, 'info');
          }
        }
        
        if (flowDirection === 'up') {
          if (currentIdx >= 0) {
            setActiveLayerIndex(currentIdx);
            addLog(`Returning back through Layer ${layeredLayers.length - 1 - currentIdx}`, 'info');
            currentIdx--;
          } else {
            clearInterval(interval);
            setSimState('completed');
            setActiveLayerIndex(null);
            addLog(`Layered request finished successfully! Clear security responsibility per layer.`, 'success');
          }
        }

      } else if (structure === 'microkernel') {
        // Microkernel Structure Flow
        if (currentIdx < microkernelLayers.length) {
          setActiveLayerIndex(currentIdx);
          
          if (currentIdx === 0) {
            addLog(`Application requests service.`, 'info');
          } else if (currentIdx === 1) {
            if (isBugged) {
              addLog(`Bug simulated in User-space Filesystem Server! Server crashed, but system is safe.`, 'warn');
              addLog(`Microkernel is restarting the failed server automatically.`, 'info');
            } else {
              addLog(`Request dispatched to User-space Filesystem server. Communicates via safe IPC.`, 'info');
            }
          } else if (currentIdx === 2) {
            addLog(`Microkernel handles essential thread scheduling & address mapping only.`, 'info');
          } else if (currentIdx === 3) {
            addLog(`Instruction executed safely on physical Hardware.`, 'success');
          }
          currentIdx++;
        } else {
          clearInterval(interval);
          setSimState('completed');
          setActiveLayerIndex(null);
          addLog(`Microkernel request successfully processed. Robust and highly reliable!`, 'success');
        }
      }
    }, 700);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="os-structure-lab-root">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Layers className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2 animate-pulse">
              Lab 2: Operating System Structures
              <span className="text-xs bg-indigo-500/20 text-indigo-300 font-normal px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                Course: CS-301
              </span>
            </h2>
            <p className="text-xs text-slate-400">Analyze the structural organization blueprints of kernel architectures, privilege spaces, and crash parameters</p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex space-x-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
          <button 
            onClick={() => setActiveTab('study')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'study' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Academic Guide</span>
          </button>
          <button 
            onClick={() => setActiveTab('playground')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'playground' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Cpu className="w-4 h-4" />
            <span>Interactive Simulator</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'study' ? (
          /* CORE STUDY GUIDE */
          <div className="h-full flex flex-col md:flex-row overflow-y-auto" id="structure-study-guide">
            {/* Left sidebar taxonomy list */}
            <div className="w-full md:w-80 bg-slate-950 border-r border-slate-800 p-6 flex flex-col space-y-3 shrink-0">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Architectures Blueprint</h3>
              {[
                { id: 'simple', name: '1. Simple Structure', desc: 'No separation of concerns, fast but insecure' },
                { id: 'monolithic', name: '2. Monolithic Structure', desc: 'One large kernel, fast communication, vulnerable' },
                { id: 'layered', name: '3. Layered Structure', desc: 'Divided into layers, strict adjacent hierarchy' },
                { id: 'microkernel', name: '4. Microkernel Structure', desc: 'Only essential tasks inside kernel, highly reliable' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setStructure(item.id as StructureType)}
                  className={`flex items-start text-left space-x-3 p-3 rounded-lg border transition-all ${structure === item.id ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-inner' : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                >
                  <div className="text-sm font-semibold">{item.name}</div>
                </button>
              ))}
            </div>

            {/* Right details content pane */}
            <div className="flex-1 p-8 overflow-y-auto bg-slate-900">
              <div className="max-w-3xl space-y-6">
                <div>
                  <h1 className="text-2xl font-black text-white">
                    {structure === 'simple' && 'Simple Operating System Structure (MS-DOS)'}
                    {structure === 'monolithic' && 'Monolithic Kernel Architecture'}
                    {structure === 'layered' && 'Layered Operating System Structure'}
                    {structure === 'microkernel' && 'Microkernel OS Structure'}
                  </h1>
                  <div className="h-1 w-16 bg-indigo-500 rounded-full mt-2"></div>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {structure === 'simple' && 'The earliest, simplest system blueprint with little or no separation between application space and kernel space. Programs directly write onto physical BIOS addresses or driver memory nodes, enabling extremely quick speeds but exposing the system to total vulnerability.'}
                  {structure === 'monolithic' && 'All system services run inside a single, massive kernel file in privileged supervisor space. File systems, process schedulers, device driver pipelines, and networking layers share identical virtual memory addresses. Highly optimized and extremely fast, but highly vulnerable: a single crash or division by zero bugs collapses the entire operating system.'}
                  {structure === 'layered' && 'The system divides cleanly into numbered, sequential horizontal rings or layers. Layer 0 is the physical hardware, while Layer N represents the unprivileged User Interface. Each layer can only execute commands by calling the specific layer directly below it, or return results directly to the layer above. Clear accountability, but heavy execution delay.'}
                  {structure === 'microkernel' && 'A robust modern paradigm that keeps only the absolute, bare-essential functions inside supervisor space (basic address space mapping, IPC message passing, thread schedules). All secondary systems like file drivers, filesystem trees, and network adapters run outside supervisor space as unprivileged user-space daemon processes. If a filesystem driver crashes, it restarts seamlessly without affecting the system core!'}
                </p>

                {/* Pros and Cons Block */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div className="bg-emerald-500/5 border border-emerald-500/20 p-5 rounded-xl">
                    <span className="font-bold text-emerald-400 text-xs uppercase tracking-wider block mb-2">Advantages</span>
                    <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
                      {structure === 'simple' && (
                        <>
                          <li>Extremely fast and lightweight execution block.</li>
                          <li>Direct low-overhead hardware manipulation interfaces.</li>
                        </>
                      )}
                      {structure === 'monolithic' && (
                        <>
                          <li>Extremely fast communication since all services reside in the same memory.</li>
                          <li>Superb hardware performance with minimal switching overhead.</li>
                        </>
                      )}
                      {structure === 'layered' && (
                        <>
                          <li>Highly modular: easy to understand, program, and maintain.</li>
                          <li>Superb security validation: each layer has a specialized role.</li>
                        </>
                      )}
                      {structure === 'microkernel' && (
                        <>
                          <li>Incredible reliability: a driver crash will not crash the microkernel.</li>
                          <li>Highly extensible: extremely easy to load new modular service daemons.</li>
                        </>
                      )}
                    </ul>
                  </div>

                  <div className="bg-rose-500/5 border border-rose-500/20 p-5 rounded-xl">
                    <span className="font-bold text-rose-400 text-xs uppercase tracking-wider block mb-2">Disadvantages</span>
                    <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
                      {structure === 'simple' && (
                        <>
                          <li>Zero security shielding: applications can overwrite the kernel completely.</li>
                          <li>Extremely difficult maintenance and troubleshooting.</li>
                        </>
                      )}
                      {structure === 'monolithic' && (
                        <>
                          <li>Extremely fragile: a single sub-system bug crashes the host kernel.</li>
                          <li>Difficult to modify or add services without compiling the entire file.</li>
                        </>
                      )}
                      {structure === 'layered' && (
                        <>
                          <li>Slower execution: system packets must travel sequentially through multiple layers.</li>
                          <li>Highly complex to arrange exact layer mappings cleanly.</li>
                        </>
                      )}
                      {structure === 'microkernel' && (
                        <>
                          <li>Higher IPC execution latency overhead.</li>
                          <li>Complicated user-space daemon coordination.</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* INTERACTIVE SIMULATOR */
          <div className="h-full flex flex-col xl:flex-row overflow-hidden" id="structure-playground">
            {/* Left Control Board */}
            <div className="w-full xl:w-80 bg-slate-950 border-r border-slate-800 p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block font-mono">1. Select Architecture</span>
                
                <div className="space-y-2">
                  {[
                    { id: 'simple', label: 'Simple MS-DOS Structure' },
                    { id: 'monolithic', label: 'Monolithic Kernel (Linux)' },
                    { id: 'layered', label: 'Layered Ring Structure' },
                    { id: 'microkernel', label: 'Microkernel Architecture' }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => setStructure(item.id as StructureType)}
                      className={`w-full text-left py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${structure === item.id ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bug crash testing trigger for Monolithic & Microkernel */}
              {(structure === 'monolithic' || structure === 'microkernel') && (
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">2. Fail-Safe Testing</span>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Inject a memory heap corruption or driver bug during active processing. See how this specific system reacts!
                  </p>
                  
                  <button
                    onClick={() => setIsBugged(!isBugged)}
                    className={`w-full py-2 px-3 text-xs font-bold rounded-lg border flex items-center justify-center gap-2 transition ${
                      isBugged 
                        ? 'bg-rose-600/20 border-rose-500 text-rose-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-rose-500/30 hover:text-slate-200'
                    }`}
                  >
                    <AlertOctagon className="w-4 h-4" />
                    <span>{isBugged ? 'Bug Injected (Active)' : 'Inject Driver Bug'}</span>
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-slate-800 flex flex-col gap-2">
                <button
                  onClick={triggerRequestSimulation}
                  disabled={simState === 'traversing'}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-40"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Simulate System Request</span>
                </button>
                <button
                  onClick={resetSimulation}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Board</span>
                </button>
              </div>

              {/* Quick info status block */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl mt-auto space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 font-mono uppercase">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Security Grade</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                  {structure === 'simple' && 'POOR. Applications run unshielded directly in ROM BIOS. Total vulnerability.'}
                  {structure === 'monolithic' && 'MODERATE. Kernel space protects hardware, but memory space is completely shared inside.'}
                  {structure === 'layered' && 'GOOD. Strict security isolation boundaries. High traversal delay.'}
                  {structure === 'microkernel' && 'EXCELLENT. Minimal privilege space. Total driver crash resistance.'}
                </p>
              </div>
            </div>

            {/* Right Structural Mapping & Log Stream */}
            <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col gap-6">
              
              {/* Graphic Diagram Canvas */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 h-[400px] flex flex-col relative overflow-hidden shadow-lg">
                <div className="absolute top-4 left-4 text-[10px] font-mono text-indigo-400 font-bold tracking-widest uppercase flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  <span>System Architecture Trace</span>
                </div>

                {/* Sub-label showing system status */}
                <div className="absolute top-4 right-4 text-[10px] font-mono">
                  System State: {' '}
                  {simState === 'idle' && <span className="text-slate-500">IDLE</span>}
                  {simState === 'traversing' && <span className="text-amber-400 animate-pulse">DISPATCHING PACKET...</span>}
                  {simState === 'bug_crashed' && <span className="text-rose-500 font-bold animate-bounce">KERNEL CRASHED!</span>}
                  {simState === 'completed' && <span className="text-emerald-400 font-bold">TASK SUCCESSFUL</span>}
                </div>

                {/* Dynamic Diagrams Render depending on selected Structure */}
                <div className="flex-1 flex flex-col justify-center items-center gap-3 max-w-xl mx-auto w-full pt-8 relative">
                  
                  {structure === 'simple' && simpleLayers.map((layer, idx) => (
                    <motion.div
                      key={idx}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-center flex flex-col items-center justify-center relative ${layer.color} ${
                        activeLayerIndex === idx ? 'scale-105 border-indigo-400 ring-4 ring-indigo-500/20' : 'border-slate-800'
                      }`}
                    >
                      <span className="text-xs font-extrabold block">{layer.name}</span>
                      <span className="text-[9px] opacity-80 mt-0.5 block">{layer.desc}</span>
                      
                      {/* Arrow overlay indicating active traversal downwards */}
                      {activeLayerIndex === idx && simState === 'traversing' && (
                        <ArrowDown className="w-4 h-4 text-indigo-400 absolute -bottom-3 animate-bounce" />
                      )}
                    </motion.div>
                  ))}

                  {structure === 'monolithic' && (
                    <div className="w-full space-y-4">
                      {/* Unprivileged User Space */}
                      <div className={`p-4 rounded-xl border border-dashed text-center relative transition-all ${
                        activeLayerIndex === 0 ? 'bg-indigo-500/20 border-indigo-500 shadow-lg scale-[1.02]' : 'bg-slate-900/40 border-slate-800'
                      }`}>
                        <span className="text-xs font-extrabold text-white block">Unprivileged User Space</span>
                        <div className="mt-2 inline-block bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400">
                          Application Program
                        </div>
                      </div>

                      {/* System Call Gate */}
                      <div className={`py-1 text-center font-mono text-[9px] tracking-widest font-bold border-y-2 border-dashed relative transition-all ${
                        activeLayerIndex === 1 ? 'border-rose-500 text-rose-300 bg-rose-500/5' : 'border-slate-800/80 text-slate-500'
                      }`}>
                        --- SYSTEM CALL BOUNDARY PRIVILEGE CROSS ---
                      </div>

                      {/* Privileged Monolithic Kernel */}
                      <div className={`p-5 rounded-2xl border transition-all text-center relative ${
                        simState === 'bug_crashed' ? 'bg-rose-950/20 border-rose-500 text-rose-400 shadow shadow-rose-900/10' :
                        activeLayerIndex === 2 ? 'bg-indigo-950 border-indigo-400 shadow-lg scale-[1.02]' : 'bg-indigo-950/40 border-indigo-950'
                      }`}>
                        <div className="flex items-center justify-between border-b border-indigo-900 pb-2 mb-3">
                          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block font-mono">supervisor kernel mode</span>
                          {simState === 'bug_crashed' && <span className="text-[9px] text-rose-500 font-bold animate-pulse font-mono">MEM_FAULT_CRASH</span>}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[9px] font-mono text-indigo-300">
                          {['File Systems', 'Network Stack', 'Process Scheduler', 'Memory Allocator'].map(mod => (
                            <div key={mod} className={`p-2 rounded border ${simState === 'bug_crashed' ? 'bg-rose-500/10 border-rose-500/20' : 'bg-indigo-900/30 border-indigo-500/20'}`}>
                              {mod}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Hardware */}
                      <div className={`p-3 rounded-xl border text-center transition-all ${
                        activeLayerIndex === 3 ? 'bg-slate-800 border-slate-600 scale-[1.02]' : 'bg-slate-950 border-slate-900 text-slate-600'
                      }`}>
                        <span className="text-[10px] font-bold uppercase block font-mono">physical hardware layer</span>
                      </div>
                    </div>
                  )}

                  {structure === 'layered' && layeredLayers.map((layer, idx) => (
                    <motion.div
                      key={idx}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-center flex flex-col items-center justify-center relative ${layer.color} ${
                        activeLayerIndex === idx ? 'scale-105 border-indigo-400 ring-4 ring-indigo-500/20' : 'border-slate-800'
                      }`}
                    >
                      <span className="text-xs font-extrabold block">{layer.name}</span>
                      <span className="text-[9px] opacity-80 mt-0.5 block">{layer.desc}</span>
                      
                      {/* Flow direction indicator arrows overlay */}
                      {activeLayerIndex === idx && simState === 'traversing' && (
                        flowDirection === 'down' 
                          ? <ArrowDown className="w-4 h-4 text-indigo-400 absolute -bottom-3 animate-bounce" />
                          : <ArrowUp className="w-4 h-4 text-indigo-400 absolute -top-3 animate-bounce" />
                      )}
                    </motion.div>
                  ))}

                  {structure === 'microkernel' && (
                    <div className="w-full space-y-4">
                      {/* Application Layer */}
                      <div className={`p-3 rounded-xl border text-center transition-all ${
                        activeLayerIndex === 0 ? 'bg-teal-500/20 border-teal-500 shadow-lg scale-[1.02]' : 'bg-slate-900/40 border-slate-800'
                      }`}>
                        <span className="text-xs font-extrabold text-white block">Application Programs (User Space)</span>
                      </div>

                      {/* User-space servers run isolated */}
                      <div className="flex items-center gap-3">
                        {['Filesystem Server', 'Network Server', 'Device Drivers'].map((srv, srvIdx) => {
                          const isFsCrashed = isBugged && srvIdx === 0;
                          return (
                            <div 
                              key={srv}
                              className={`flex-1 p-3 rounded-xl border text-center transition-all text-[10px] font-bold ${
                                isFsCrashed ? 'bg-rose-500/10 border-rose-500 text-rose-400 animate-pulse' :
                                activeLayerIndex === 1 ? 'bg-teal-950 border-teal-500 text-teal-200' : 'bg-slate-900/30 border-slate-800 text-slate-500'
                              }`}
                            >
                              <span>{srv}</span>
                              {isFsCrashed && <span className="text-[8px] text-rose-500 block font-mono font-bold mt-1">RESTARTING...</span>}
                            </div>
                          );
                        })}
                      </div>

                      {/* Minimal Microkernel core */}
                      <div className={`p-3.5 rounded-xl border text-center transition-all relative ${
                        activeLayerIndex === 2 ? 'bg-teal-950 border-teal-400 shadow-lg scale-[1.02]' : 'bg-teal-950/40 border-teal-950'
                      }`}>
                        <div className="absolute top-1 left-2 text-[8px] font-mono text-teal-400 uppercase">supervisor microkernel</div>
                        <span className="text-xs font-extrabold text-white mt-1 block">Basic Microkernel operations</span>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">IPC Message Routing & Scheduler Threading</p>
                      </div>

                      {/* Hardware */}
                      <div className={`p-3 rounded-xl border text-center transition-all ${
                        activeLayerIndex === 3 ? 'bg-slate-800 border-slate-600 scale-[1.02]' : 'bg-slate-950 border-slate-900 text-slate-600'
                      }`}>
                        <span className="text-[10px] font-bold uppercase block font-mono">hardware</span>
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Logs terminal */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col h-[180px]">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Kernel Message Logs</h4>
                
                <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-2 pr-1" id="kernel-logs-console">
                  {logs.map((l, i) => (
                    <div 
                      key={i}
                      className={`p-1.5 rounded border ${
                        l.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                        l.type === 'warn' ? 'bg-rose-500/5 border-rose-500/25 text-amber-400' :
                        l.type === 'error' ? 'bg-rose-500/10 border-rose-500 text-rose-500 font-semibold' :
                        'bg-slate-900/50 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="text-indigo-400 font-bold">[{l.time}]</span> {l.text}
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
}
