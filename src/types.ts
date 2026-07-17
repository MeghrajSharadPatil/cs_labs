/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SubjectId = 'os' | 'dbms' | 'cn' | 'dsa';

export interface Subject {
  id: SubjectId;
  title: string;
  code: string;
  shortDesc: string;
  description: string;
  icon: string;
  color: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

// OS Lab Types
export type OSType = 'batch' | 'multiprogramming' | 'timesharing' | 'multiprocessing';

export type JobState = 'ready' | 'running' | 'io_wait' | 'completed';

export interface Job {
  id: string;
  name: string;
  color: string;
  burstTime: number;       // total CPU execution time needed
  remainingTime: number;   // remaining execution time
  ioTriggerTime: number;   // time tick when job triggers an I/O request (0 means no I/O)
  ioDuration: number;      // how long the I/O operation takes
  ioRemaining: number;     // remaining I/O wait ticks
  state: JobState;
  cpuId?: number;          // ID of the CPU running it (for multiprocessing)
  arrivalTime: number;     // when the job arrived in the queue
  waitingTime: number;     // time spent waiting in ready queue
  completionTime: number;  // time when job completed
}

export interface SimulationLog {
  tick: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface SimulationMetrics {
  cpuUtilization: number;
  throughput: number;
  avgWaitingTime: number;
  totalTime: number;
  idleTicks: number;
}

// DBMS Lab Types
export interface TableRow {
  [key: string]: string | number;
}

export interface DBTable {
  name: string;
  columns: string[];
  rows: TableRow[];
}

// Computer Networks Lab Types
export interface NetworkNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: 'client' | 'router' | 'server';
  ipAddress: string;
}

export interface NetworkLink {
  source: string;
  target: string;
  latency: number; // in ms
}

export interface NetworkPacket {
  id: string;
  source: string;
  target: string;
  path: string[];
  currentNodeIndex: number;
  progress: number; // 0 to 1
  state: 'routing' | 'delivered' | 'dropped';
}
