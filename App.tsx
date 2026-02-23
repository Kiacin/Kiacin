
import React, { useState, useEffect } from 'react';
import { User, Task, CalendarEvent } from './types';
import { storageService } from './services/storageService';
import { authService } from './services/authService';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import TaskList from './components/Tasks/TaskList';
import MatrixView from './components/Matrix/MatrixView';
import CalendarView from './components/Calendar/CalendarView';
import ProfileView from './components/Profile/ProfileView';
import UpcomingExams from './components/UpcomingExams';
import Footer from './components/Footer';
import { Activity, ClipboardList, LayoutGrid, Calendar, LogOut, MapPin } from 'lucide-react';
import NexusLogo from './components/NexusLogo';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'matrix' | 'calendar' | 'profile'>('dashboard');

  useEffect(() => {
    const loggedInUser = authService.getCurrentUser();
    if (loggedInUser) {
      setUser(loggedInUser);
      refreshData(loggedInUser.id);
    }
  }, []);

  const refreshData = (userId: string) => {
    setTasks(storageService.getTasksByUserId(userId));
    setCalendar(storageService.getCalendarByUserId(userId));
  };

  const handleLogin = (u: User) => {
    setUser(u);
    refreshData(u.id);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTasks([]);
    setCalendar([]);
  };

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard tasks={tasks} user={user} onTabChange={setActiveTab} />;
      case 'tasks':
        return <TaskList tasks={tasks} userId={user.id} onTasksUpdated={() => refreshData(user.id)} />;
      case 'matrix':
        return <MatrixView tasks={tasks} />;
      case 'calendar':
        return <CalendarView tasks={tasks} userId={user.id} calendar={calendar} onCalendarUpdated={() => refreshData(user.id)} />;
      case 'profile':
        return <ProfileView user={user} onUserUpdated={(updatedUser) => setUser(updatedUser)} />;
      default:
        return <Dashboard tasks={tasks} user={user} onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 p-6 fixed h-full shadow-lg z-50">
        <div className="flex items-center gap-3 mb-2 px-2">
          <NexusLogo size={36} />
          <div className="flex flex-col">
            <span className="font-extrabold text-2xl tracking-tighter text-slate-800 leading-none">NEXUS</span>
            <span className="text-[7px] font-black text-[#f27024] uppercase tracking-widest mt-1">Da Nang Campus</span>
          </div>
        </div>
        
        <div className="px-2 mb-8 flex items-center gap-1.5 text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100 pb-4">
          <MapPin size={10} className="text-slate-300" />
          FPT University
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar pr-1">
          <NavItem icon={<Activity size={20}/>} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<ClipboardList size={20}/>} label="Academic Tasks" active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} />
          <NavItem icon={<LayoutGrid size={20}/>} label="The Matrix" active={activeTab === 'matrix'} onClick={() => setActiveTab('matrix')} />
          <NavItem icon={<Calendar size={20}/>} label="Study Planner" active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} specialIconColor="text-black" />
          
          <UpcomingExams tasks={tasks} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 mb-6 p-2 w-full rounded-2xl border transition-all text-left ${
              activeTab === 'profile' 
                ? 'bg-slate-100 border-slate-200 ring-2 ring-slate-200' 
                : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
            }`}
          >
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white shadow-lg shrink-0"
              style={{ backgroundColor: user.avatarColor || '#f27024' }}
            >
              {user.username[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-slate-800 truncate text-sm">{user.username}</p>
              <p className="text-[10px] font-black text-slate-400 truncate uppercase tracking-tighter">{user.studentId}</p>
            </div>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-400 hover:text-rose-600 transition-colors w-full text-left px-4 py-3 hover:bg-rose-50 rounded-xl font-bold text-sm"
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <div className="md:hidden glass-effect sticky top-0 z-50 px-4 py-3 flex items-center justify-between border-b border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <NexusLogo size={32} />
          <div className="flex flex-col">
            <span className="font-extrabold text-xl text-slate-800 tracking-tighter leading-none">NEXUS</span>
            <span className="text-[6px] font-black text-[#f27024] uppercase tracking-widest">Da Nang</span>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('profile')}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-xs shadow-md"
          style={{ backgroundColor: user.avatarColor || '#f27024' }}
        >
          {user.username[0].toUpperCase()}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:ml-72">
        <main className="flex-1 p-4 md:p-10">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
        
        {/* Footer Integration */}
        <Footer />
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-effect border-t border-slate-200 px-6 py-4 flex justify-between items-center z-[100]">
        <MobileNavItem icon={<Activity size={24}/>} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem icon={<ClipboardList size={24}/>} active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} />
        <MobileNavItem icon={<LayoutGrid size={24}/>} active={activeTab === 'matrix'} onClick={() => setActiveTab('matrix')} />
        <MobileNavItem icon={<Calendar size={24}/>} active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} />
      </nav>
    </div>
  );
}

const NavItem = ({ icon, label, active, onClick, specialIconColor }: { icon: any, label: string, active: boolean, onClick: () => void, specialIconColor?: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-200 font-bold ${
      active 
        ? 'bg-[#f27024] text-white shadow-xl shadow-orange-100' 
        : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
    }`}
  >
    <div className={`${active ? (specialIconColor ? specialIconColor : 'text-white') : ''}`}>
      {icon}
    </div>
    <span className="text-sm">{label}</span>
  </button>
);

const MobileNavItem = ({ icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) => (
  <button onClick={onClick} className={`${active ? 'text-[#f27024] scale-110' : 'text-slate-400'} transition-all p-2`}>
    {icon}
  </button>
);
