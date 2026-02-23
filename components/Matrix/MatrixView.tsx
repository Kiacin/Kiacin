
import React from 'react';
import { Task, EisenhowerQuadrant } from '../../types';
import { QUADRANT_COLORS } from '../../constants';
import { Info, HelpCircle, Brain, Sparkles, AlertCircle } from 'lucide-react';

interface MatrixViewProps {
  tasks: Task[];
}

export default function MatrixView({ tasks }: MatrixViewProps) {
  const getTasksByQuadrant = (q: EisenhowerQuadrant) => 
    tasks.filter(t => t.quadrant === q && t.isAnalyzed);
  
  const unanalyzedTasks = tasks.filter(t => !t.isAnalyzed);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">The Eisenhower Matrix</h1>
          <p className="text-slate-500">Every task you add appears here immediately.</p>
        </div>
      </div>

      {/* GLOBAL INBOX - ALWAYS VISIBLE AT TOP IF NOT EMPTY */}
      {unanalyzedTasks.length > 0 && (
        <div className="bg-indigo-600 rounded-[2.5rem] p-8 shadow-2xl shadow-indigo-200 animate-in zoom-in-95">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <HelpCircle size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Unprioritized Tasks</h3>
              <p className="text-indigo-100 text-sm font-bold opacity-80">{unanalyzedTasks.length} tasks waiting for AI analysis</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {unanalyzedTasks.map(task => (
              <div key={task.id} className="bg-white p-5 rounded-2xl shadow-sm border border-transparent hover:border-white transition-all group">
                <h4 className="font-bold text-slate-800 line-clamp-1 mb-2">{task.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">{task.description || 'No description'}</p>
                <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                   <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">Waiting</span>
                   <Brain size={14} className="text-slate-200 group-hover:text-indigo-600 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* THE EISENHOWER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Quadrant 
          title="Do First" 
          subtitle="Urgent & Important" 
          tasks={getTasksByQuadrant(EisenhowerQuadrant.DO_FIRST)} 
          colorClass={QUADRANT_COLORS[EisenhowerQuadrant.DO_FIRST]} 
        />
        <Quadrant 
          title="Schedule" 
          subtitle="Important, Not Urgent" 
          tasks={getTasksByQuadrant(EisenhowerQuadrant.SCHEDULE)} 
          colorClass={QUADRANT_COLORS[EisenhowerQuadrant.SCHEDULE]} 
        />
        <Quadrant 
          title="Delegate" 
          subtitle="Urgent, Not Important" 
          tasks={getTasksByQuadrant(EisenhowerQuadrant.DELEGATE)} 
          colorClass={QUADRANT_COLORS[EisenhowerQuadrant.DELEGATE]} 
        />
        <Quadrant 
          title="Eliminate" 
          subtitle="Neither Urgent Nor Important" 
          tasks={getTasksByQuadrant(EisenhowerQuadrant.ELIMINATE)} 
          colorClass={QUADRANT_COLORS[EisenhowerQuadrant.ELIMINATE]} 
        />
      </div>

      {tasks.length === 0 && (
        <div className="py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
           <h3 className="text-xl font-bold text-slate-800">Your Matrix is Empty</h3>
           <p className="text-slate-500 mt-2">Go to "Academic Tasks" to start building your academic nexus.</p>
        </div>
      )}
    </div>
  );
}

const Quadrant = ({ title, subtitle, tasks, colorClass }: { title: string, subtitle: string, tasks: Task[], colorClass: string }) => {
  const [hoveredTask, setHoveredTask] = React.useState<string | null>(null);

  return (
    <div className={`flex flex-col rounded-[2.5rem] p-8 border-2 min-h-[400px] transition-all relative overflow-hidden ${colorClass}`}>
      <div className="mb-8 relative z-10">
        <h3 className="text-2xl font-black uppercase tracking-tighter mb-1">{title}</h3>
        <p className="text-[10px] opacity-70 font-black tracking-widest uppercase">{subtitle}</p>
      </div>
      
      <div className="flex-1 space-y-4 relative z-10">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <div 
              key={task.id} 
              className="bg-white/95 backdrop-blur rounded-2xl p-5 shadow-sm relative group cursor-pointer border border-transparent hover:border-current/30 transition-all hover:-translate-y-0.5"
              onMouseEnter={() => setHoveredTask(task.id)}
              onMouseLeave={() => setHoveredTask(null)}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-slate-800 text-sm truncate pr-2">{task.title}</span>
                <Info size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
              </div>

              {hoveredTask === task.id && (
                <div className="absolute left-0 right-0 top-full mt-3 z-[60] bg-slate-900 text-white p-6 rounded-[2rem] text-sm shadow-2xl animate-in fade-in slide-in-from-top-4">
                  <p className="font-black text-indigo-400 uppercase tracking-widest text-[10px] mb-2">AI Reasoning</p>
                  <p className="leading-relaxed font-medium text-slate-200 italic">"{task.reasoning}"</p>
                  <div className="absolute -top-1 left-6 w-3 h-3 bg-slate-900 rotate-45" />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-20 border-2 border-dashed border-current rounded-[2rem] py-12">
            <span className="text-[10px] font-black uppercase tracking-widest">Empty Sector</span>
          </div>
        )}
      </div>
    </div>
  );
};
