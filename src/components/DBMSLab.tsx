/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Play, RefreshCw, Terminal, CheckCircle, HelpCircle, Table, ArrowRight, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DBTable, TableRow } from '../types';

const STUDENTS_TABLE: DBTable = {
  name: 'Students',
  columns: ['student_id', 'name', 'age', 'major_id'],
  rows: [
    { student_id: 1, name: 'Meghraj Patil', age: 20, major_id: 101 },
    { student_id: 2, name: 'Aniket Sharma', age: 21, major_id: 102 },
    { student_id: 3, name: 'Priya Nair', age: 19, major_id: 101 },
    { student_id: 4, name: 'Siddharth Rao', age: 22, major_id: 103 },
    { student_id: 5, name: 'Tanya Singh', age: 20, major_id: 102 },
  ],
};

const MAJORS_TABLE: DBTable = {
  name: 'Majors',
  columns: ['major_id', 'major_name', 'department'],
  rows: [
    { major_id: 101, major_name: 'Computer Science', department: 'CSE' },
    { student_id: 2, major_id: 102, major_name: 'Electronics', department: 'ECE' },
    { student_id: 3, major_id: 103, major_name: 'Mechanical', department: 'ME' },
  ],
};

interface Lesson {
  id: number;
  title: string;
  description: string;
  targetQuery: string;
  expectedRowsCount: number;
  type: 'select_all' | 'where_clause' | 'join_query';
}

const LESSONS: Lesson[] = [
  {
    id: 1,
    title: '1. Basic SELECT & Projection',
    description: 'Fetch only the name and age columns of all students.',
    targetQuery: 'SELECT name, age FROM Students',
    expectedRowsCount: 5,
    type: 'select_all',
  },
  {
    id: 2,
    title: '2. WHERE Filtering',
    description: 'Find students who are 21 years or older.',
    targetQuery: 'SELECT * FROM Students WHERE age >= 21',
    expectedRowsCount: 2,
    type: 'where_clause',
  },
  {
    id: 3,
    title: '3. Relational INNER JOIN',
    description: 'Join the Students table with Majors to retrieve department names.',
    targetQuery: 'SELECT Students.name, Majors.major_name FROM Students INNER JOIN Majors ON Students.major_id = Majors.major_id',
    expectedRowsCount: 5,
    type: 'join_query',
  },
];

export default function DBMSLab() {
  const [currentLessonIdx, setCurrentLessonIdx] = useState(0);
  const [customSQL, setCustomSQL] = useState('');
  const [queryOutput, setQueryOutput] = useState<DBTable | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeColumns, setActiveColumns] = useState<string[]>([]);
  const [activeRowIds, setActiveRowIds] = useState<number[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const activeLesson = LESSONS[currentLessonIdx];

  const handleRunQuery = () => {
    setIsRunning(true);
    setQueryOutput(null);
    setSuccessMessage(null);
    setActiveRowIds([]);
    setActiveColumns([]);

    setTimeout(() => {
      let resultRows: TableRow[] = [];
      let resultCols: string[] = [];

      if (activeLesson.type === 'select_all') {
        resultCols = ['name', 'age'];
        setActiveColumns(['name', 'age']);
        resultRows = STUDENTS_TABLE.rows.map(r => ({ name: r.name, age: r.age }));
        setActiveRowIds([1, 2, 3, 4, 5]);
        setSuccessMessage('Query executed! Projecting "name" and "age" columns from all students.');
      } else if (activeLesson.type === 'where_clause') {
        resultCols = STUDENTS_TABLE.columns;
        setActiveColumns(STUDENTS_TABLE.columns);
        const filtered = STUDENTS_TABLE.rows.filter(r => (r.age as number) >= 21);
        resultRows = filtered;
        setActiveRowIds(filtered.map(r => r.student_id as number));
        setSuccessMessage('Query executed! Filtered rows where age >= 21 (Aniket & Siddharth matches).');
      } else if (activeLesson.type === 'join_query') {
        resultCols = ['name', 'major_name', 'department'];
        setActiveColumns(['name', 'major_id', 'major_name', 'department']);
        
        resultRows = STUDENTS_TABLE.rows.map(student => {
          const major = MAJORS_TABLE.rows.find(m => m.major_id === student.major_id);
          return {
            name: student.name,
            major_name: major ? major.major_name : 'N/A',
            department: major ? major.department : 'N/A'
          };
        });
        setActiveRowIds([1, 2, 3, 4, 5]);
        setSuccessMessage('Query executed! Successfully completed primary-foreign key join on major_id!');
      }

      setQueryOutput({
        name: 'Query_Result',
        columns: resultCols,
        rows: resultRows
      });
      setIsRunning(false);
    }, 1200);
  };

  const loadLesson = (idx: number) => {
    setCurrentLessonIdx(idx);
    setQueryOutput(null);
    setSuccessMessage(null);
    setActiveColumns([]);
    setActiveRowIds([]);
    setCustomSQL(LESSONS[idx].targetQuery);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100" id="dbms-lab-root">
      {/* Subject Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Database Systems Lab: Relational Algebra & SQL
              <span className="text-xs bg-emerald-500/20 text-emerald-300 font-normal px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Course: CS-202
              </span>
            </h2>
            <p className="text-xs text-slate-400">Interactive workspace to write relational queries, filter schemas, and animate table joins</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        
        {/* Left Column: Lesson Desk & Code SQL Prompt */}
        <div className="w-full lg:w-[420px] bg-slate-950 border-r border-slate-800 p-6 overflow-y-auto flex flex-col gap-6" id="dbms-lesson-desk">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Relational Lessons</h3>
            
            <div className="space-y-2">
              {LESSONS.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  id={`dbms-lesson-btn-${lesson.id}`}
                  onClick={() => loadLesson(idx)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${currentLessonIdx === idx ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-md' : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                >
                  <div className="text-xs font-bold">{lesson.title}</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">{lesson.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SQL Editor Console */}
          <div className="space-y-3 pt-6 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1.5 uppercase text-emerald-400">
                <Code className="w-4 h-4" />
                Structured Query
              </span>
              <span className="font-mono text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-500">SQL-92 compliant</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-xs relative shadow-inner">
              <div className="flex items-center gap-1.5 text-slate-500 mb-2 border-b border-slate-800/80 pb-2">
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span>Console Prompt</span>
              </div>
              <textarea
                id="sql-query-editor"
                value={customSQL || activeLesson.targetQuery}
                onChange={(e) => setCustomSQL(e.target.value)}
                rows={4}
                className="w-full bg-transparent text-emerald-300 border-none outline-none resize-none focus:ring-0 leading-relaxed font-mono"
              />
              <div className="absolute bottom-2 right-2 flex space-x-1.5">
                <button
                  id="btn-sql-reset"
                  onClick={() => {
                    setCustomSQL(activeLesson.targetQuery);
                    setQueryOutput(null);
                  }}
                  className="p-1 text-slate-500 hover:text-white hover:bg-slate-800 rounded transition"
                  title="Reset Query to Lesson Default"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>

            <button
              id="btn-sql-run"
              onClick={handleRunQuery}
              disabled={isRunning}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white animate-pulse" />
              <span>Compile & Run Query</span>
            </button>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-2 text-slate-400">
            <div className="font-bold text-white flex items-center gap-1.5 text-xs mb-1">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              Relational Schema Info
            </div>
            <p className="leading-snug">The database schema consists of two tables: <span className="text-white font-semibold">Students</span> and <span className="text-white font-semibold">Majors</span>. Joining them utilizes the <span className="text-emerald-400 font-mono">major_id</span> field as the shared foreign-key key.</p>
          </div>
        </div>

        {/* Right Column: Physical Tables & Live Output Visualization */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-900 flex flex-col gap-6" id="dbms-table-board">
          
          {/* Source Tables Panel */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-500" />
              In-Memory Relational Schema Tables
            </h4>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Students Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-indigo-400 font-mono">Table: Students</span>
                  <span className="text-[10px] text-slate-500 font-mono">5 rows x 4 columns</span>
                </div>
                <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/40">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[10px]">
                        {STUDENTS_TABLE.columns.map(col => (
                          <th key={col} className={`p-2 ${activeColumns.includes(col) ? 'text-emerald-400 bg-emerald-500/10' : ''}`}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {STUDENTS_TABLE.rows.map((row, idx) => {
                        const isMatch = activeRowIds.includes(row.student_id as number);
                        return (
                          <tr 
                            key={idx} 
                            className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-all ${isMatch ? 'bg-emerald-500/5 border-emerald-500/30' : ''}`}
                          >
                            <td className="p-2 text-slate-500">{row.student_id}</td>
                            <td className={`p-2 font-semibold ${isMatch ? 'text-white' : 'text-slate-300'}`}>{row.name}</td>
                            <td className="p-2 text-slate-400">{row.age}</td>
                            <td className="p-2 text-slate-400">{row.major_id}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Majors Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-amber-400 font-mono">Table: Majors</span>
                  <span className="text-[10px] text-slate-500 font-mono">3 rows x 3 columns</span>
                </div>
                <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/40">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[10px]">
                        {MAJORS_TABLE.columns.map(col => (
                          <th key={col} className={`p-2 ${activeColumns.includes(col) ? 'text-emerald-400 bg-emerald-500/10' : ''}`}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="font-mono text-slate-300">
                      {MAJORS_TABLE.rows.map((row, idx) => {
                        const isMatchedJoin = activeColumns.includes('major_name');
                        return (
                          <tr 
                            key={idx} 
                            className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-all ${isMatchedJoin ? 'bg-emerald-500/5 border-emerald-500/30' : ''}`}
                          >
                            <td className="p-2 text-slate-500">{row.major_id}</td>
                            <td className="p-2 font-semibold text-slate-300">{row.major_name}</td>
                            <td className="p-2 text-slate-400">{row.department}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Query Compilation & Live Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex-1 flex flex-col justify-between min-h-[220px]">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-500" />
                Query Return Visualizer
              </h4>

              {/* Dynamic Status / Execution Alert */}
              <AnimatePresence mode="wait">
                {isRunning && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-8 text-xs text-slate-400 space-y-3 font-mono"
                  >
                    <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                    <span>Parsing relational nodes... Performing cartesian join & projection filtering...</span>
                  </motion.div>
                )}

                {!isRunning && successMessage && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 rounded-lg p-3 text-xs flex items-center gap-2 mb-4 font-mono leading-relaxed"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{successMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Results Table */}
            {!isRunning && queryOutput && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900 flex-1 flex flex-col"
              >
                <div className="flex justify-between items-center bg-slate-950 border-b border-slate-800 px-4 py-2 text-xs font-mono">
                  <span className="font-bold text-emerald-400">Result: SELECT_OUTPUT</span>
                  <span className="text-[10px] text-slate-500">{queryOutput.rows.length} records retrieved</span>
                </div>
                <div className="flex-1 overflow-auto max-h-48">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-slate-400 border-b border-slate-800 font-mono text-[10px]">
                        {queryOutput.columns.map(col => (
                          <th key={col} className="p-3">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="font-mono text-white">
                      {queryOutput.rows.map((row, idx) => (
                        <tr key={idx} className="border-b border-slate-800/30 hover:bg-slate-800/30 transition-colors">
                          {queryOutput.columns.map(col => (
                            <td key={col} className="p-3 font-semibold">{row[col]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {!isRunning && !queryOutput && (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-600 text-xs py-8 border border-dashed border-slate-800 rounded-lg font-mono">
                <Database className="w-8 h-8 mb-2 opacity-30" />
                <span>Compile the query to see the resulting projected table nodes.</span>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
