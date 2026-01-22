
import React from 'react';
import { Task, EisenhowerQuadrant } from '../../types';
import { QUADRANT_COLORS } from '../../constants';
import { Info, HelpCircle } from 'lucide-react';

interface MatrixViewProps {
  tasks: Task[];
}

export default function MatrixView({ tasks }: MatrixViewProps) {
  const getTasksByQuadrant = (q: EisenhowerQuadrant) => tasks.filter(t => t.quadrant === q && t.isAnalyzed);
  const unanalyzedTasks = tasks.filter(t => !t.isAnalyzed);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">The Matrix</h1>
        <p className="text-slate-500">Prioritize your workload with clarity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[600px]">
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
          subtitle="Not Urgent, Not Important" 
          tasks={getTasksByQuadrant(EisenhowerQuadrant.ELIMINATE)} 
          colorClass={QUADRANT_COLORS[EisenhowerQuadrant.ELIMINATE]} 
        />
      </div>

      {unanalyzedTasks.length > 0 && (
        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="text-slate-400" size={20} />
            <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider">Inbox / Unprioritized</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {unanalyzedTasks.map(task => (
              <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="font-bold text-slate-700 text-sm">{task.title}</p>
                <p className="text-xs text-slate-400 mt-1">Needs Analysis</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const Quadrant = ({ title, subtitle, tasks, colorClass }: { title: string, subtitle: string, tasks: Task[], colorClass: string }) => {
  const [hoveredTask, setHoveredTask] = React.useState<string | null>(null);

  return (
    <div className={`flex flex-col rounded-3xl p-6 border-2 min-h-[300px] ${colorClass}`}>
      <div className="mb-4">
        <h3 className="text-xl font-extrabold uppercase tracking-tight">{title}</h3>
        <p className="text-sm opacity-70 font-bold">{subtitle}</p>
      </div>
      
      <div className="flex-1 space-y-3">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <div 
              key={task.id} 
              className="bg-white/90 backdrop-blur rounded-xl p-4 shadow-sm relative group cursor-pointer border border-transparent hover:border-current/30 transition-all"
              onMouseEnter={() => setHoveredTask(task.id)}
              onMouseLeave={() => setHoveredTask(null)}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm truncate">{task.title}</span>
                <Info size={16} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
              </div>

              {hoveredTask === task.id && (
                <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white text-slate-800 p-5 rounded-2xl text-sm shadow-2xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
                  <p className="font-extrabold text-indigo-600 mb-2 uppercase tracking-wider text-[10px]">AI Insight</p>
                  <p className="leading-relaxed font-semibold">{task.reasoning}</p>
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-white border-l border-t border-slate-200 rotate-45" />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="flex-1 flex items-center justify-center opacity-40 border-2 border-dashed border-current rounded-2xl py-12">
            <p className="text-sm font-bold uppercase tracking-widest italic">No tasks assigned</p>
          </div>
        )}
      </div>
    </div>
  );
};
