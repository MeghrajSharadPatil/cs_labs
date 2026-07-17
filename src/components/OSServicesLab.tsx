/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, CheckCircle, AlertTriangle, ShieldCheck, 
  Settings, Terminal, FileText, Send, Activity, UserCheck, Play, RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ActivityItem {
  id: string;
  activity: string;
  serviceId: string;
  correctService: string;
  userSelection?: string;
  isCorrect?: boolean;
}

const ACTIVITIES_LIST: ActivityItem[] = [
  { id: '1', activity: 'Opening MS Word', serviceId: 'prog_exec', correctService: 'Program Execution' },
  { id: '2', activity: 'Typing using a keyboard', serviceId: 'io_ops', correctService: 'I/O Operations' },
  { id: '3', activity: 'Creating a folder named "CSE"', serviceId: 'fs_man', correctService: 'File System Manipulation' },
  { id: '4', activity: 'Printing an engineering report', serviceId: 'io_ops', correctService: 'I/O Operations' },
  { id: '5', activity: 'Using a password/fingerprint to log in', serviceId: 'sec', correctService: 'Protection & Security' },
  { id: '6', activity: 'Running Google Chrome and VLC player together', serviceId: 'res_all', correctService: 'Resource Allocation' },
  { id: '7', activity: 'Popup alert stating "Printer Not Connected"', serviceId: 'err_det', correctService: 'Error Detection' },
  { id: '8', activity: 'Checking CPU/RAM usage in Task Manager', serviceId: 'acct', correctService: 'Accounting' },
  { id: '9', activity: 'Sending an email over Outlook network', serviceId: 'comm', correctService: 'Communication' }
];

const SERVICES_CATALOG = [
  { id: 'ui', title: 'User Interface', desc: 'Allows humans to interact with the computer (GUI desktop, touch screen, CLI terminal).' },
  { id: 'prog_exec', title: 'Program Execution', desc: 'Loads programs from disk into RAM memory and triggers execution.' },
  { id: 'io_ops', title: 'I/O Operations', desc: 'Manages physical inputs (mouse clicks, typing) and outputs (printers, screen rendering).' },
  { id: 'fs_man', title: 'File System Manipulation', desc: 'Directs creation, deletion, copy, and rename of directories and files.' },
  { id: 'comm', title: 'Communication', desc: 'Allows local threads or remote network sockets to safely exchange details.' },
  { id: 'err_det', title: 'Error Detection', desc: 'Constantly audits components to detect hardware failure or driver crashes.' },
  { id: 'res_all', title: 'Resource Allocation', desc: 'Splits core CPU clocks and RAM memory partitions to concurrently active jobs.' },
  { id: 'acct', title: 'Accounting', desc: 'Records hardware logs, usage metrics, and network byte ratios for diagnostics.' },
  { id: 'sec', title: 'Protection & Security', desc: 'Enforces permissions, authentication gates, user logins, and isolated spaces.' }
];

export default function OSServicesLab() {
  const [activeTab, setActiveTab] = useState<'guide' | 'matcher'>('matcher');
  const [activities, setActivities] = useState<ActivityItem[]>(ACTIVITIES_LIST);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);

  // Restart the matching game
  const resetGame = () => {
    setActivities(ACTIVITIES_LIST.map(a => ({ ...a, userSelection: undefined, isCorrect: undefined })));
    setSelectedActivityId(null);
    setScore(null);
    setCompleted(false);
  };

  const handleSelectService = (serviceId: string, serviceTitle: string) => {
    if (!selectedActivityId) return;

    setActivities(prev => prev.map(act => {
      if (act.id === selectedActivityId) {
        const correct = act.serviceId === serviceId;
        return {
          ...act,
          userSelection: serviceTitle,
          isCorrect: correct
        };
      }
      return act;
    }));

    setSelectedActivityId(null);
  };

  const handleCheckAnswers = () => {
    const correctCount = activities.filter(act => act.isCorrect).length;
    setScore(correctCount);
    setCompleted(true);
  };

  const activeActivity = activities.find(a => a.id === selectedActivityId);

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="os-services-lab-root">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Lab 3: Operating System Services
              <span className="text-xs bg-emerald-500/20 text-emerald-300 font-normal px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-mono">
                LAB-03
              </span>
            </h2>
            <p className="text-xs text-slate-400">Identify, categorize, and map software/hardware actions into core system-level service models</p>
          </div>
        </div>

        {/* Tab Switch */}
        <div className="flex space-x-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
          <button 
            onClick={() => setActiveTab('guide')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'guide' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <FileText className="w-4 h-4" />
            <span>Services Catalog</span>
          </button>
          <button 
            onClick={() => setActiveTab('matcher')}
            className={`flex items-center space-x-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'matcher' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Interactive Matcher</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'guide' ? (
          /* CORE SERVICES GUIDE - slide 63 & 73 */
          <div className="h-full overflow-y-auto p-8 bg-slate-900" id="services-guide">
            <div className="max-w-4xl mx-auto space-y-8">
              
              <div className="text-center space-y-2 max-w-xl mx-auto">
                <span className="text-xs font-bold text-emerald-400 font-mono tracking-widest uppercase">system calls & capabilities</span>
                <h3 className="text-2xl font-black text-white">System Services Architecture Overview</h3>
                <p className="text-slate-400 text-xs">
                  An operating system provides specific services that support program execution, communication links, resource accounting, and hardware protection layers.
                </p>
              </div>

              {/* Service Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SERVICES_CATALOG.map(srv => {
                  let icon = <Settings className="w-5 h-5 text-slate-400" />;
                  if (srv.id === 'ui') icon = <Terminal className="w-5 h-5 text-sky-400" />;
                  if (srv.id === 'prog_exec') icon = <Play className="w-5 h-5 text-indigo-400" />;
                  if (srv.id === 'io_ops') icon = <FileText className="w-5 h-5 text-emerald-400" />;
                  if (srv.id === 'fs_man') icon = <FileText className="w-5 h-5 text-teal-400" />;
                  if (srv.id === 'comm') icon = <Send className="w-5 h-5 text-indigo-400" />;
                  if (srv.id === 'err_det') icon = <AlertTriangle className="w-5 h-5 text-amber-500" />;
                  if (srv.id === 'res_all') icon = <Settings className="w-5 h-5 text-teal-400" />;
                  if (srv.id === 'acct') icon = <Activity className="w-5 h-5 text-purple-400" />;
                  if (srv.id === 'sec') icon = <ShieldCheck className="w-5 h-5 text-rose-400 animate-pulse" />;

                  return (
                    <div key={srv.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 hover:border-emerald-500/30 transition-all duration-300 shadow-md">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                          {icon}
                        </div>
                        <h4 className="font-bold text-white text-sm">{srv.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{srv.desc}</p>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        ) : (
          /* INTERACTIVE ACTIVITY-TO-SERVICE MATCHER - slide 74 */
          <div className="h-full flex flex-col lg:flex-row overflow-hidden" id="services-matcher">
            
            {/* Left Activities List (Slide 74) */}
            <div className="flex-1 p-6 overflow-y-auto bg-slate-900 border-r border-slate-800 flex flex-col gap-6">
              
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Lab Experiment Board</span>
                  <span className="text-[10px] bg-slate-950 font-mono text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">Slide 74 Activity</span>
                </h3>
                <p className="text-xs text-slate-400">Match the real-world activities below to the correct primary system OS Service blocks.</p>
              </div>

              {/* Score summary panel if completed */}
              {completed && (
                <div className={`p-5 rounded-2xl border text-center space-y-2 ${
                  score !== null && score >= 7 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-rose-500/5 border-rose-500/20 text-slate-300'
                }`}>
                  <h4 className="text-lg font-black tracking-tight text-white uppercase">Grading Report Card</h4>
                  <p className="text-xs">
                    You answered <strong className="text-emerald-400">{score} / {activities.length}</strong> correctly!
                  </p>
                  <p className="text-[10px] font-mono text-slate-500">Certified by Savitribai Phule Pune University Coursework Node</p>
                </div>
              )}

              {/* Matching Activities Grid */}
              <div className="grid grid-cols-1 gap-3">
                {activities.map(act => {
                  const isSelected = selectedActivityId === act.id;
                  
                  let badge = null;
                  if (act.userSelection) {
                    badge = act.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Wrong</span>
                      </span>
                    );
                  }

                  return (
                    <div 
                      key={act.id}
                      onClick={() => !completed && setSelectedActivityId(act.id)}
                      className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-3 ${
                        isSelected ? 'bg-indigo-600/10 border-indigo-500' :
                        act.userSelection ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold text-slate-500">#{act.id}</span>
                            <span className="text-xs font-bold text-white">{act.activity}</span>
                          </div>
                          {act.userSelection && (
                            <p className="text-[10px] text-slate-400 font-medium">
                              Mapped to: <strong className="text-white">{act.userSelection}</strong> 
                              {!act.isCorrect && (
                                <span className="text-rose-400 font-mono"> (Expected: {act.correctService})</span>
                              )}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          {badge}
                          {!act.userSelection && (
                            <span className="text-[10px] font-mono text-slate-500 hover:text-slate-300">
                              {isSelected ? (
                                <>
                                  <span className="lg:hidden">SELECT SERVICE BELOW</span>
                                  <span className="hidden lg:inline">CLICK SERVICE RULER ON RIGHT</span>
                                </>
                              ) : (
                                'CLICK TO MAP'
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Inline selection buttons (Excellent UX for mobile/all screen constraints) */}
                      {isSelected && (
                        <div 
                          className="mt-2 pt-3 border-t border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="col-span-full text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1">
                            Assign OS Service:
                          </div>
                          {[
                            { id: 'ui', label: 'User Interface' },
                            { id: 'prog_exec', label: 'Program Execution' },
                            { id: 'io_ops', label: 'I/O Operations' },
                            { id: 'fs_man', label: 'File System Manipulation' },
                            { id: 'comm', label: 'Communication' },
                            { id: 'err_det', label: 'Error Detection' },
                            { id: 'res_all', label: 'Resource Allocation' },
                            { id: 'acct', label: 'Accounting' },
                            { id: 'sec', label: 'Protection & Security' }
                          ].map(srv => (
                            <button
                              key={srv.id}
                              onClick={() => handleSelectService(srv.id, srv.label)}
                              className="text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-500/10 hover:text-emerald-400 border border-slate-800 hover:border-emerald-500/30 rounded-lg text-xs font-semibold text-slate-300 transition-all active:scale-[0.98]"
                            >
                              {srv.label}
                            </button>
                          ))}
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>

              {/* Actions footer */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                {!completed ? (
                  <button
                    onClick={handleCheckAnswers}
                    disabled={activities.some(act => !act.userSelection)}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition"
                  >
                    Submit Matcher Results
                  </button>
                ) : (
                  <button
                    onClick={resetGame}
                    className="flex-1 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Practice Board</span>
                  </button>
                )}
              </div>

            </div>

            {/* Right Service Mapping Board (shown only on large desktop screens) */}
            <div className="hidden lg:flex w-full lg:w-[350px] xl:w-[380px] bg-slate-950 p-6 overflow-y-auto shrink-0 flex-col gap-6 border-l border-slate-800/80">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block font-mono">Core Service Modules</span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {selectedActivityId 
                    ? `Click on the matching OS Service below to assign it to activity: "${activeActivity?.activity}"` 
                    : 'Select an activity on the left first to link a service block.'
                  }
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { id: 'ui', label: 'User Interface' },
                  { id: 'prog_exec', label: 'Program Execution' },
                  { id: 'io_ops', label: 'I/O Operations' },
                  { id: 'fs_man', label: 'File System Manipulation' },
                  { id: 'comm', label: 'Communication' },
                  { id: 'err_det', label: 'Error Detection' },
                  { id: 'res_all', label: 'Resource Allocation' },
                  { id: 'acct', label: 'Accounting' },
                  { id: 'sec', label: 'Protection & Security' }
                ].map(srv => {
                  const isDisabled = !selectedActivityId || completed;
                  return (
                    <button
                      key={srv.id}
                      onClick={() => handleSelectService(srv.id, srv.label)}
                      disabled={isDisabled}
                      className={`w-full text-left p-3 text-xs font-bold rounded-xl border transition-all ${
                        isDisabled 
                          ? 'opacity-40 cursor-not-allowed bg-slate-900/20 border-slate-900 text-slate-600' 
                          : 'bg-slate-900 hover:bg-slate-800/80 border-slate-800 text-slate-300 hover:text-white hover:border-emerald-500/40 active:scale-[0.98]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{srv.label}</span>
                        {selectedActivityId && (
                          <span className="text-[9px] font-mono text-emerald-400 tracking-wider">SELECT</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Student badge credit */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl mt-auto space-y-1.5 text-center">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono">Academic Verification</span>
                <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  Answers curated based on Silberschatz & Galvin standard reference bibliography curriculum.
                </p>
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
}
