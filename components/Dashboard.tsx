
import React from 'react';
import { Task, User, EisenhowerQuadrant } from '../types';
import { ArrowRight, ListTodo, BrainCircuit, Target, LayoutGrid } from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
  user: User;
  onTabChange: (tab: any) => void;
}

export default function Dashboard({ tasks, user, onTabChange }: DashboardProps) {
  const analyzedTasks = tasks.filter(t => t.isAnalyzed);
  const urgentTasks = tasks.filter(t => t.quadrant === EisenhowerQuadrant.DO_FIRST);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Hello, {user.username}! 👋</h1>
        <p className="text-slate-500">You have {tasks.length} tasks in your backlog. {analyzedTasks.length} are prioritized.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          icon={<ListTodo className="text-indigo-600" />} 
          label="Pending Tasks" 
          value={tasks.length} 
          color="bg-indigo-50"
        />
        <StatCard 
          icon={<BrainCircuit className="text-purple-600" />} 
          label="AI Prioritized" 
          value={analyzedTasks.length} 
          color="bg-purple-50"
        />
        <StatCard 
          icon={<Target className="text-rose-600" />} 
          label="Urgent Action" 
          value={urgentTasks.length} 
          color="bg-rose-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Start Planning</h3>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Don't just list your tasks. Let's analyze their impact and urgency to build a study schedule that actually works for you.
          </p>
          <div className="mt-auto flex flex-col gap-3">
            <ActionButton 
              label="Input New Tasks" 
              icon={<ListTodo size={20}/>}
              onClick={() => onTabChange('tasks')}
            />
            <ActionButton 
              label="View Eisenhower Matrix" 
              icon={<LayoutGrid size={20} className="rotate-45" />} 
              primary 
              onClick={() => onTabChange('matrix')}
            />
          </div>
        </div>

        <div className="bg-rose-50 p-8 rounded-3xl border border-rose-100 shadow-sm flex flex-col relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-rose-900 mb-4 flex items-center gap-2">
              <Target size={22} className="text-rose-600" />
              Urgent Attention Required
            </h3>
            {urgentTasks.length > 0 ? (
              <ul className="space-y-4">
                {urgentTasks.slice(0, 3).map(task => (
                  <li key={task.id} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-rose-200 shadow-sm">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span className="font-semibold text-rose-800 truncate">{task.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-rose-600/70 italic">No urgent tasks detected. Great job staying ahead!</p>
            )}
            <button 
              onClick={() => onTabChange('calendar')}
              className="mt-8 flex items-center gap-2 font-bold text-rose-700 hover:text-rose-900 transition-colors"
            >
              See Weekly Schedule <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, label, value, color }: { icon: any, label: string, value: number, color: string }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 flex items-center gap-5 shadow-sm">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const ActionButton = ({ label, icon, primary, onClick }: { label: string, icon: any, primary?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl font-bold transition-all ${
      primary 
        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100' 
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span>{label}</span>
    </div>
    <ArrowRight size={18} />
  </button>
);
