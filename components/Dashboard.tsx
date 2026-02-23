
import React from 'react';
import { Task, User, EisenhowerQuadrant } from '../types';
import { ArrowRight, ListTodo, BrainCircuit, Target, LayoutGrid, GraduationCap } from 'lucide-react';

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
        <div className="flex items-center gap-2 mb-2">
          <GraduationCap className="text-[#f27024]" size={20} />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Da Nang Campus Portal</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Hello, {user.username}!</h1>
        <p className="text-slate-500 font-medium">You have {tasks.length} tasks in the list. {analyzedTasks.length} has been analyzed by AI..</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          icon={<ListTodo className="text-indigo-600" />} 
          label="Total tasks" 
          value={tasks.length} 
          color="bg-indigo-50"
        />
        <StatCard 
          icon={<BrainCircuit className="text-purple-600" />} 
          label="AI analyzed" 
          value={analyzedTasks.length} 
          color="bg-purple-50"
        />
        <StatCard 
          icon={<Target className="text-[#f27024]" />} 
          label="Urgent tasks" 
          value={urgentTasks.length} 
          color="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-xl font-bold text-slate-800 mb-4 uppercase tracking-tighter">Strategic Launchpad</h3>
          <p className="text-sm text-slate-500 mb-8 leading-relaxed font-medium">
            Optimize your learning journey at FPTU. Every task added will be immediately synchronized with your personal Eisenhower Matrix for AI analysis.
          </p>
          <div className="mt-auto flex flex-col gap-3">
            <ActionButton 
              label="Add Tasks" 
              icon={<ListTodo size={20}/>}
              onClick={() => onTabChange('tasks')}
            />
            <ActionButton 
              label="Go to the Matrix" 
              icon={<LayoutGrid size={20}/>} 
              primary 
              onClick={() => onTabChange('matrix')}
            />
          </div>
        </div>

        <div className="bg-orange-50 p-8 rounded-[3rem] border border-orange-100 shadow-sm flex flex-col relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-orange-900 mb-4 flex items-center gap-2 uppercase tracking-tighter">
              <Target size={22} className="text-[#f27024]" />
              Important Tasks
            </h3>
            {urgentTasks.length > 0 ? (
              <ul className="space-y-4">
                {urgentTasks.slice(0, 3).map(task => (
                  <li key={task.id} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-orange-200 shadow-sm transition-transform hover:scale-[1.02]">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#f27024] animate-pulse" />
                    <span className="font-bold text-orange-900 truncate text-sm">{task.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-orange-600/70 italic font-medium text-sm">Lịch trình của bạn đang rất tối ưu. Không có cảnh báo khẩn cấp.</p>
            )}
            <button 
              onClick={() => onTabChange('calendar')}
              className="mt-8 flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-orange-700 hover:text-orange-900 transition-colors"
            >
              Xem Lịch Học Full <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, label, value, color }: { icon: any, label: string, value: number, color: string }) => (
  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 flex items-center gap-5 shadow-sm">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const ActionButton = ({ label, icon, primary, onClick }: { label: string, icon: any, primary?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl font-bold transition-all ${
      primary 
        ? 'bg-[#f27024] text-white hover:bg-[#d9621e] shadow-xl shadow-orange-100' 
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-[11px] uppercase tracking-wider">{label}</span>
    </div>
    <ArrowRight size={18} />
  </button>
);
