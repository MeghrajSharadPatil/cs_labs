/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Network, Send, RefreshCw, Radio, HardDrive, Cpu, AlertTriangle, CheckCircle2, Server, HelpCircle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NetworkNode, NetworkLink, NetworkPacket } from '../types';

const NODES: NetworkNode[] = [
  { id: 'client', name: 'Student Terminal', type: 'client', x: 10, y: 50, ipAddress: '192.168.1.100' },
  { id: 'router1', name: 'Gateway Core A', type: 'router', x: 40, y: 22, ipAddress: '10.0.0.1' },
  { id: 'router2', name: 'Gateway Core B', type: 'router', x: 40, y: 78, ipAddress: '10.0.0.2' },
  { id: 'router3', name: 'Regional Backbone', type: 'router', x: 70, y: 50, ipAddress: '10.0.0.3' },
  { id: 'server', name: 'Educational Server', type: 'server', x: 90, y: 50, ipAddress: '104.24.12.80' },
];

export default function NetworkLab() {
  const [congestedRouter, setCongestedRouter] = useState<'none' | 'router1' | 'router2'>('none');
  const [packet, setPacket] = useState<NetworkPacket | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [logs, setLogs] = useState<{ time: string; text: string; type: 'info' | 'success' | 'warn' }[]>([]);
  const [activePath, setActivePath] = useState<string[]>([]);

  // Compute actual latencies based on congestion state
  const getLatency = (source: string, target: string): number => {
    // Normal link latencies
    if (source === 'client' && target === 'router1') return congestedRouter === 'router1' ? 120 : 15;
    if (source === 'client' && target === 'router2') return congestedRouter === 'router2' ? 110 : 35;
    if (source === 'router1' && target === 'router3') return 20;
    if (source === 'router2' && target === 'router3') return 15;
    if (source === 'router3' && target === 'server') return 10;
    return 1000; // infinite
  };

  // Dijkstra / Shortest Path calculation
  const calculateShortestPath = (): string[] => {
    const lat1 = getLatency('client', 'router1') + getLatency('router1', 'router3') + getLatency('router3', 'server');
    const lat2 = getLatency('client', 'router2') + getLatency('router2', 'router3') + getLatency('router3', 'server');
    
    if (lat1 <= lat2) {
      return ['client', 'router1', 'router3', 'server'];
    } else {
      return ['client', 'router2', 'router3', 'server'];
    }
  };

  const currentPath = calculateShortestPath();

  const handleSendPacket = () => {
    if (isRouting) return;
    
    const path = calculateShortestPath();
    setIsRouting(true);
    setLogs([]);
    
    // Create new packet state
    const newPacket: NetworkPacket = {
      id: Math.random().toString(),
      source: 'client',
      target: 'server',
      path: path,
      currentNodeIndex: 0,
      progress: 0,
      state: 'routing'
    };
    setPacket(newPacket);

    // Initial log
    addLog(`Packet generated: TTL=64, Header IP Src=192.168.1.100, Dst=104.24.12.80. Resolving next-hop node.`, 'info');

    // Run hop timers
    let currentHop = 0;
    const executeHop = () => {
      if (currentHop >= path.length - 1) {
        setPacket(prev => prev ? { ...prev, state: 'delivered', progress: 1 } : null);
        addLog(`Packet delivered successfully to 104.24.12.80! HTTP 200 OK received.`, 'success');
        setIsRouting(false);
        return;
      }

      const fromNodeId = path[currentHop];
      const toNodeId = path[currentHop + 1];
      const linkLatency = getLatency(fromNodeId, toNodeId);
      
      addLog(`Forwarding packet from ${fromNodeId.toUpperCase()} to ${toNodeId.toUpperCase()} (Hop Link Latency: ${linkLatency}ms).`, 'info');

      // Animate progress on this hop
      let progressVal = 0;
      const progressInterval = setInterval(() => {
        progressVal += 0.1;
        if (progressVal >= 1) {
          clearInterval(progressInterval);
          currentHop += 1;
          setPacket(prev => prev ? { ...prev, currentNodeIndex: currentHop, progress: 0 } : null);
          executeHop();
        } else {
          setPacket(prev => prev ? { ...prev, progress: progressVal } : null);
        }
      }, 100);
    };

    setTimeout(() => {
      executeHop();
    }, 500);
  };

  const addLog = (text: string, type: 'info' | 'success' | 'warn') => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { time, text, type }]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100" id="network-lab-root">
      {/* Subject Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Computer Networks Lab: Dynamic Shortest Path Routing
              <span className="text-xs bg-indigo-500/20 text-indigo-300 font-normal px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                Course: CS-303
              </span>
            </h2>
            <p className="text-xs text-slate-400">Model how packet hop routers forward TCP/IP headers, dynamically recalculating Dijkstra matrices</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col xl:flex-row">
        
        {/* Left Column: Network Config */}
        <div className="w-full xl:w-96 bg-slate-950 border-r border-slate-800 p-6 overflow-y-auto flex flex-col gap-6" id="network-config-side">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Routing Protocol Panel</h3>
            
            <div className="space-y-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <label className="text-xs font-semibold text-slate-300 block">Induce Network Congestion</label>
              <p className="text-[10px] text-slate-500 leading-snug mb-3">
                Simulate peak-hour buffer queue delays by manually congesting active routers. Watch how the routing matrix reacts!
              </p>
              
              <div className="space-y-2">
                {[
                  { id: 'none', label: 'All Links Healthy (Normal Latency)' },
                  { id: 'router1', label: 'Congest Core A (Spike to 120ms)' },
                  { id: 'router2', label: 'Congest Core B (Spike to 110ms)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    id={`net-congest-btn-${opt.id}`}
                    onClick={() => setCongestedRouter(opt.id as any)}
                    className={`w-full py-2 px-3 text-left rounded-lg text-xs font-semibold border transition ${congestedRouter === opt.id ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-800">
            <button
              id="btn-network-send"
              onClick={handleSendPacket}
              disabled={isRouting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4 fill-white" />
              <span>Send TCP/IP Packet</span>
            </button>
          </div>

          {/* Core study tip */}
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-2 text-slate-400 mt-auto">
            <div className="font-bold text-white flex items-center gap-1.5 text-xs mb-1">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              Routing Table Stats
            </div>
            <div className="space-y-1 font-mono text-[10px] text-slate-400 leading-snug">
              <div>Path A: Client → Core A → Backbone → Server</div>
              <div className="font-bold text-slate-300">Total Delay: {getLatency('client', 'router1') + getLatency('router1', 'router3') + 10}ms</div>
              <div className="h-2"></div>
              <div>Path B: Client → Core B → Backbone → Server</div>
              <div className="font-bold text-slate-300">Total Delay: {getLatency('client', 'router2') + getLatency('router2', 'router3') + 10}ms</div>
            </div>
          </div>
        </div>

        {/* Right Column: Physical Node Diagram and Log Stream */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col gap-6" id="network-topology-board">
          
          {/* Topology Screen */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between h-[420px] relative overflow-hidden shadow-lg shadow-black/40">
            <div className="absolute top-3 left-4 text-[10px] font-mono text-indigo-400 font-bold tracking-widest uppercase flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>Dynamic Path Topology</span>
            </div>

            {/* Dynamic visual path label */}
            <div className="absolute top-3 right-4 text-[10px] font-mono text-slate-500">
              Active Path: <span className="text-white font-bold">{currentPath.map(p => p.toUpperCase()).join(' → ')}</span>
            </div>

            {/* Physical visual canvas inside container */}
            <div className="flex-1 w-full relative mt-4">
              
              {/* Dynamic SVG links underneath nodes */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Client to Router 1 */}
                <line x1="10%" y1="50%" x2="40%" y2="22%" stroke={congestedRouter === 'router1' ? '#f43f5e' : '#4338ca'} strokeWidth="2.5" />
                {/* Client to Router 2 */}
                <line x1="10%" y1="50%" x2="40%" y2="78%" stroke={congestedRouter === 'router2' ? '#f43f5e' : '#4338ca'} strokeWidth="2.5" />
                {/* Router 1 to Router 3 */}
                <line x1="40%" y1="22%" x2="70%" y2="50%" stroke="#4338ca" strokeWidth="2.5" />
                {/* Router 2 to Router 3 */}
                <line x1="40%" y1="78%" x2="70%" y2="50%" stroke="#4338ca" strokeWidth="2.5" />
                {/* Router 3 to Server */}
                <line x1="70%" y1="50%" x2="90%" y2="50%" stroke="#4338ca" strokeWidth="2.5" />

                {/* Animated Flow Packet Overlay */}
                {packet && packet.state === 'routing' && (
                  <circle
                    cx={`${
                      packet.path[packet.currentNodeIndex] === 'client' && packet.path[packet.currentNodeIndex + 1] === 'router1' ? 10 + packet.progress * 30 :
                      packet.path[packet.currentNodeIndex] === 'client' && packet.path[packet.currentNodeIndex + 1] === 'router2' ? 10 + packet.progress * 30 :
                      packet.path[packet.currentNodeIndex] === 'router1' ? 40 + packet.progress * 30 :
                      packet.path[packet.currentNodeIndex] === 'router2' ? 40 + packet.progress * 30 :
                      70 + packet.progress * 20
                    }%`}
                    cy={`${
                      packet.path[packet.currentNodeIndex] === 'client' && packet.path[packet.currentNodeIndex + 1] === 'router1' ? 50 - packet.progress * 28 :
                      packet.path[packet.currentNodeIndex] === 'client' && packet.path[packet.currentNodeIndex + 1] === 'router2' ? 50 + packet.progress * 28 :
                      packet.path[packet.currentNodeIndex] === 'router1' ? 22 + packet.progress * 28 :
                      packet.path[packet.currentNodeIndex] === 'router2' ? 78 - packet.progress * 28 :
                      50
                    }%`}
                    r="8"
                    fill="#10b981"
                    className="shadow-md shadow-emerald-500/20"
                  />
                )}
              </svg>

              {/* Render physical coordinate nodes absolute overlay */}
              {NODES.map(node => {
                const isActiveHop = packet && packet.path[packet.currentNodeIndex] === node.id;
                const isOptimalPath = currentPath.includes(node.id);

                return (
                  <div
                    key={node.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center space-y-2 select-none"
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  >
                    {/* Visual node shell */}
                    <div className={`p-3 rounded-2xl border flex items-center justify-center transition-all ${
                      node.type === 'client' ? 'bg-indigo-500/10 border-indigo-500 text-white' :
                      node.type === 'server' ? 'bg-emerald-500/10 border-emerald-500 text-white' :
                      congestedRouter === node.id ? 'bg-rose-500/20 border-rose-500 text-rose-400' :
                      isActiveHop ? 'bg-amber-500/20 border-amber-500 text-amber-300' :
                      isOptimalPath ? 'bg-slate-900 border-indigo-400 text-slate-100' :
                      'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      {node.type === 'client' && <HardDrive className="w-5 h-5" />}
                      {node.type === 'router' && <Cpu className="w-5 h-5" />}
                      {node.type === 'server' && <Server className="w-5 h-5" />}
                    </div>

                    {/* Meta info tags */}
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-300 block font-sans tracking-tight">{node.name}</span>
                      <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{node.ipAddress}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom inline statistics gauge */}
            <div className="flex justify-around items-center bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 text-xs font-mono">
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block">Link Core A Cost</span>
                <span className={`font-bold ${congestedRouter === 'router1' ? 'text-rose-500' : 'text-emerald-400'}`}>
                  {congestedRouter === 'router1' ? '120ms (High Queue Delay)' : '15ms (Healthy)'}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-800"></div>
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block">Link Core B Cost</span>
                <span className={`font-bold ${congestedRouter === 'router2' ? 'text-rose-500' : 'text-emerald-400'}`}>
                  {congestedRouter === 'router2' ? '110ms (High Queue Delay)' : '35ms (Healthy)'}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-800"></div>
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block">Active Path Overhead</span>
                <span className="font-bold text-white">
                  {currentPath.length - 1} hops
                </span>
              </div>
            </div>
          </div>

          {/* Log terminal */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col flex-1 h-[180px]">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Live Packet Analyzer Output</h4>
            
            <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-2 pr-1" id="packet-logs-console">
              {logs.length === 0 ? (
                <div className="text-slate-600 text-xs py-4 flex items-center gap-1.5 justify-center">
                  <Activity className="w-4 h-4 text-slate-700" />
                  <span>Transmit a packet to stream traceroute log records.</span>
                </div>
              ) : (
                logs.map((l, i) => (
                  <div 
                    key={i}
                    className={`p-1.5 rounded border ${
                      l.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                      l.type === 'warn' ? 'bg-rose-500/5 border-rose-500/20 text-rose-400' :
                      'bg-slate-900/50 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="text-indigo-400 font-bold">[{l.time}]</span> {l.text}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
