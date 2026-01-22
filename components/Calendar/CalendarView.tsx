
import React, { useState } from 'react';
import { Task, CalendarEvent } from '../../types';
import { storageService } from '../../services/storageService';
import { geminiService } from '../../services/geminiService';
import { WEEK_DAYS } from '../../constants';
import { Sparkles, Save, RefreshCw, AlertCircle, Plus, X, Trash2, Clock } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  userId: string;
  calendar: CalendarEvent[];
  onCalendarUpdated: () => void;
}

export default function CalendarView({ tasks, userId, calendar, onCalendarUpdated }: CalendarViewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewEvents, setPreviewEvents] = useState<CalendarEvent[] | null>(null);
  const [showCommitmentForm, setShowCommitmentForm] = useState(false);
  
  // Commitment Form State
  const [comTitle, setComTitle] = useState('');
  const [comDay, setComDay] = useState('Monday');
  const [comStart, setComStart] = useState('09:00');
  const [comEnd, setComEnd] = useState('10:00');

  const analyzedTasks = tasks.filter(t => t.isAnalyzed);
  const userCommitments = calendar.filter(e => e.isCommitment);

  const handleGeneratePlan = async () => {
    if (analyzedTasks.length === 0) {
      alert("Please prioritize some tasks in the Task List first!");
      return;
    }
    
    setIsGenerating(true);
    try {
      const suggestedEvents = await geminiService.generateSchedule(tasks, userCommitments);
      
      const aiEvents: CalendarEvent[] = suggestedEvents.map(e => ({
        ...e,
        id: crypto.randomUUID(),
        userId: userId, // Ensure userId is attached
        isCommitment: false
      }));

      // Preview includes EXISTING commitments plus NEW AI events
      setPreviewEvents([...userCommitments, ...aiEvents]);
    } catch (err) {
      console.error(err);
      alert("Failed to generate schedule. Please try again.");
    }
    setIsGenerating(false);
  };

  const saveSchedule = () => {
    if (previewEvents) {
      storageService.saveCalendarEvents(previewEvents, userId);
      setPreviewEvents(null);
      onCalendarUpdated();
    }
  };

  const handleAddCommitment = (e: React.FormEvent) => {
    e.preventDefault();
    const newCommitment: CalendarEvent = {
      id: crypto.randomUUID(),
      userId: userId, // Added userId to commitment
      title: comTitle,
      day: comDay,
      startTime: comStart,
      endTime: comEnd,
      isCommitment: true
    };
    
    // Add to current calendar directly
    const updatedCalendar = [...calendar, newCommitment];
    storageService.saveCalendarEvents(updatedCalendar, userId);
    onCalendarUpdated();
    setShowCommitmentForm(false);
    setComTitle('');
  };

  const deleteCommitment = (id: string) => {
    const updated = calendar.filter(e => e.id !== id);
    storageService.saveCalendarEvents(updated, userId);
    onCalendarUpdated();
  };

  const displayedEvents = previewEvents || calendar;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Study Planner</h1>
          <p className="text-slate-500">Fixed commitments block AI from scheduling study sessions.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowCommitmentForm(true)}
            className="px-5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Plus size={18} />
            <span>Add Commitment</span>
          </button>

          {previewEvents ? (
             <div className="flex items-center gap-2">
                <button 
                  onClick={() => setPreviewEvents(null)}
                  className="px-4 py-2 text-slate-500 font-bold hover:text-slate-700"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveSchedule}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-100 flex items-center gap-2 font-bold transition-all"
                >
                  <Save size={18} />
                  Accept AI Plan
                </button>
             </div>
          ) : (
            <button 
              onClick={handleGeneratePlan}
              disabled={isGenerating}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-100 flex items-center gap-2 font-bold transition-all disabled:opacity-50"
            >
              {isGenerating ? <RefreshCw className="animate-spin" size={20} /> : <Sparkles size={20} />}
              <span>{calendar.some(e => !e.isCommitment) ? 'Regenerate Study Plan' : 'Generate Study Plan'}</span>
            </button>
          )}
        </div>
      </div>

      {previewEvents && (
        <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl flex items-center gap-4 text-indigo-800 shadow-sm">
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white flex-shrink-0">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="font-bold">AI Draft Ready!</p>
            <p className="text-sm opacity-80">This schedule respects your lunch/dinner breaks and fixed commitments. Review and click "Accept" to save.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {WEEK_DAYS.map(day => {
          const dayEvents = displayedEvents.filter(e => e.day.toLowerCase() === day.toLowerCase());
          return (
            <div key={day} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col min-h-[450px] shadow-sm">
              <div className="bg-slate-50 p-4 border-b border-slate-200 text-center">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block mb-0.5">{day.substring(0, 3)}</span>
                <p className="text-sm font-extrabold text-slate-800">{day}</p>
              </div>
              <div className="p-3 flex-1 space-y-3">
                {dayEvents.length > 0 ? (
                  dayEvents.sort((a,b) => a.startTime.localeCompare(b.startTime)).map(event => (
                    <div 
                      key={event.id} 
                      className={`relative group p-3 rounded-xl border transition-all ${
                        event.isCommitment 
                          ? 'bg-slate-50 border-slate-200' 
                          : 'bg-indigo-50 border-indigo-100 shadow-sm'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${event.isCommitment ? 'text-slate-400' : 'text-indigo-400'}`}>
                          {event.startTime} - {event.endTime}
                        </p>
                        {event.isCommitment && !previewEvents && (
                          <button 
                            onClick={() => deleteCommitment(event.id)}
                            className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className={`text-xs font-bold leading-tight ${event.isCommitment ? 'text-slate-600' : 'text-indigo-900'}`}>
                        {event.title}
                      </p>
                      {event.isCommitment && <span className="text-[9px] font-bold text-slate-400 uppercase mt-2 block italic">Fixed Block</span>}
                    </div>
                  ))
                ) : (
                  <div className="h-full flex items-center justify-center py-10 opacity-20">
                    <p className="text-[10px] text-slate-400 font-bold uppercase rotate-90 whitespace-nowrap">Free Block</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Commitment Modal */}
      {showCommitmentForm && (
        <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Add Fixed Commitment</h2>
              <button onClick={() => setShowCommitmentForm(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddCommitment} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Event Title</label>
                <input 
                  required autoFocus
                  value={comTitle} onChange={e => setComTitle(e.target.value)} 
                  className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800" 
                  placeholder="E.g. Biology Lecture, Gym, Work" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Day of the Week</label>
                <select 
                  value={comDay} onChange={e => setComDay(e.target.value)}
                  className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"
                >
                  {WEEK_DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Start Time</label>
                  <input 
                    type="time" required 
                    value={comStart} onChange={e => setComStart(e.target.value)} 
                    className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">End Time</label>
                  <input 
                    type="time" required 
                    value={comEnd} onChange={e => setComEnd(e.target.value)} 
                    className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800" 
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-slate-800 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-900 transition-all mt-4">
                Save Commitment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
