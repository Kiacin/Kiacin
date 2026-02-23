
import React, { useState, useMemo } from 'react';
import { Task, CalendarEvent } from '../../types';
import { storageService } from '../../services/storageService';
import { geminiService } from '../../services/geminiService';
import { Sparkles, Save, RefreshCw, Plus, X, Trash2, Calendar as CalendarIcon, Move, ChevronLeft, ChevronRight, ListTodo, Clock } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  userId: string;
  calendar: CalendarEvent[];
  onCalendarUpdated: () => void;
}

export default function CalendarView({ tasks, userId, calendar, onCalendarUpdated }: CalendarViewProps) {
  // Use Monday of the current week as the reference point
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(d.setDate(diff));
    monday.setHours(0,0,0,0);
    return monday;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [previewEvents, setPreviewEvents] = useState<CalendarEvent[] | null>(null);
  const [showCommitmentForm, setShowCommitmentForm] = useState(false);
  const [movingEvent, setMovingEvent] = useState<CalendarEvent | null>(null);

  // Form states
  const [comTitle, setComTitle] = useState('');
  const [comDate, setComDate] = useState(new Date().toISOString().split('T')[0]);
  const [comStart, setComStart] = useState('09:00');
  const [comEnd, setComEnd] = useState('10:00');
  const [moveDate, setMoveDate] = useState('');
  const [moveTime, setMoveTime] = useState('');

  // Calculate the 7 days of the current week
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      return {
        date: d,
        dateStr: d.toISOString().split('T')[0],
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate()
      };
    });
  }, [weekStart]);

  const timeSlots = Array.from({ length: 16 }, (_, i) => {
    const hour = i + 7; // 07:00 to 22:00
    return `${hour.toString().padStart(2, '0')}:00`;
  });

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const handleGeneratePlan = async () => {
    const analyzedTasks = tasks.filter(t => t.isAnalyzed);
    if (analyzedTasks.length === 0) {
      alert("Please prioritize some tasks first!");
      return;
    }

    setIsGenerating(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const weekStartStr = weekStart.toISOString().split('T')[0];
      const suggested = await geminiService.generateSchedule(tasks, calendar.filter(e => e.isCommitment), weekStartStr, todayStr);
      
      const aiEvents: CalendarEvent[] = suggested.map(s => ({
        ...s,
        id: crypto.randomUUID(),
        userId,
        day: new Date(s.date).toLocaleDateString('en-US', { weekday: 'long' }),
        isCommitment: false
      }));

      setPreviewEvents([...calendar.filter(e => e.isCommitment), ...aiEvents]);
    } catch (err) {
      alert("AI generation failed.");
    }
    setIsGenerating(false);
  };

  const handleAddCommitment = (e: React.FormEvent) => {
    e.preventDefault();
    const newCom: CalendarEvent = {
      id: crypto.randomUUID(),
      userId,
      title: comTitle,
      date: comDate,
      day: new Date(comDate).toLocaleDateString('en-US', { weekday: 'long' }),
      startTime: comStart,
      endTime: comEnd,
      isCommitment: true
    };
    storageService.saveCalendarEvents([...calendar, newCom], userId);
    onCalendarUpdated();
    setShowCommitmentForm(false);
    setComTitle('');
  };

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movingEvent) return;

    const [h, m] = moveTime.split(':').map(Number);
    const formattedEnd = `${(h+1).toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

    const updated = calendar.map(evt => {
      if (evt.id === movingEvent.id) {
        return { ...evt, date: moveDate, startTime: moveTime, endTime: formattedEnd };
      }
      return evt;
    });

    storageService.saveCalendarEvents(updated, userId);
    onCalendarUpdated();
    setMovingEvent(null);
  };

  const deleteEvent = (id: string) => {
    const updated = calendar.filter(e => e.id !== id);
    storageService.saveCalendarEvents(updated, userId);
    onCalendarUpdated();
  };

  const displayedEvents = previewEvents || calendar;

  return (
    <div className="flex flex-col gap-6 pb-24 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
            <CalendarIcon size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter">Study Planner</h1>
            <div className="flex items-center gap-3 mt-1">
              <button onClick={prevWeek} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400"><ChevronLeft size={16} /></button>
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">
                Week of {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
              <button onClick={nextWeek} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setShowCommitmentForm(true)} className="px-4 py-2.5 rounded-xl border-2 border-slate-100 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50">
            Add Commitment
          </button>
          {previewEvents ? (
            <div className="flex items-center gap-2">
              <button onClick={() => setPreviewEvents(null)} className="px-4 py-2 text-slate-400 font-bold text-xs uppercase tracking-widest">Discard</button>
              <button onClick={() => { storageService.saveCalendarEvents(previewEvents, userId); setPreviewEvents(null); onCalendarUpdated(); }} className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg">Save AI Week</button>
            </div>
          ) : (
            <button onClick={handleGeneratePlan} disabled={isGenerating} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-2 disabled:opacity-50">
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
              AI Week Planner
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full lg:w-72 bg-white rounded-[2rem] border border-slate-200 p-6 flex-shrink-0 shadow-sm h-fit sticky top-6">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-4">
            <ListTodo size={18} className="text-indigo-600" />
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Task Inbox</h3>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
            {tasks.filter(t => t.isAnalyzed).map(t => (
              <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors">
                <p className="text-[11px] font-bold text-slate-800 truncate">{t.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[8px] font-black uppercase text-indigo-400 tracking-tighter">Due: {t.deadline}</span>
                  <span className="text-[8px] font-black uppercase text-slate-400">{t.estimatedHours}h</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Time Grid */}
        <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Day Header Row */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-slate-100 bg-slate-50/50">
            <div className="border-r border-slate-100 flex items-center justify-center">
              <Clock size={14} className="text-slate-300" />
            </div>
            {weekDays.map(d => (
              <div key={d.dateStr} className="py-4 text-center border-r border-slate-100 last:border-r-0">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-0.5">{d.label}</span>
                <span className={`text-lg font-black ${d.dateStr === new Date().toISOString().split('T')[0] ? 'text-indigo-600' : 'text-slate-800'}`}>{d.dayNum}</span>
              </div>
            ))}
          </div>

          {/* Time Slots Body */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] relative h-[800px] overflow-y-auto custom-scrollbar">
            {/* Hour Indicators */}
            <div className="flex flex-col">
              {timeSlots.map(time => (
                <div key={time} className="h-20 border-b border-slate-50 border-r border-slate-100 flex items-start justify-center pt-2">
                  <span className="text-[9px] font-black text-slate-400">{time}</span>
                </div>
              ))}
            </div>

            {/* Day Columns */}
            {weekDays.map(d => {
              const dayEvents = displayedEvents.filter(e => e.date === d.dateStr);
              return (
                <div key={d.dateStr} className="relative border-r border-slate-100 last:border-r-0">
                  {/* Background Grid Lines */}
                  {timeSlots.map(time => (
                    <div key={time} className="h-20 border-b border-slate-50" />
                  ))}

                  {/* Absolute Events */}
                  {dayEvents.map(evt => {
                    const [sh, sm] = evt.startTime.split(':').map(Number);
                    const [eh, em] = evt.endTime.split(':').map(Number);
                    const topPos = (sh - 7) * 80 + (sm / 60) * 80;
                    const height = (eh - sh) * 80 + ((em - sm) / 60) * 80;

                    return (
                      <div 
                        key={evt.id}
                        onClick={() => !evt.isCommitment && (setMovingEvent(evt), setMoveDate(evt.date), setMoveTime(evt.startTime))}
                        className={`absolute left-1 right-1 p-2 rounded-xl border shadow-sm transition-all cursor-pointer z-10 hover:z-20 hover:scale-[1.02] flex flex-col group ${
                          evt.isCommitment ? 'bg-slate-50 border-slate-200' : 'bg-white border-indigo-100 ring-1 ring-indigo-50/50'
                        }`}
                        style={{ top: `${topPos}px`, height: `${height}px` }}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-[8px] font-black uppercase tracking-tighter ${evt.isCommitment ? 'text-slate-400' : 'text-indigo-500'}`}>
                            {evt.startTime}
                          </span>
                          {evt.isCommitment && !previewEvents && (
                            <button onClick={(e) => { e.stopPropagation(); deleteEvent(evt.id); }} className="opacity-0 group-hover:opacity-100 transition-opacity text-rose-400">
                              <Trash2 size={10} />
                            </button>
                          )}
                        </div>
                        <p className={`text-[10px] font-black leading-tight ${evt.isCommitment ? 'text-slate-600' : 'text-slate-800'}`}>
                          {evt.title}
                        </p>
                        {!evt.isCommitment && (
                          <div className="mt-auto opacity-0 group-hover:opacity-100 transition-opacity">
                            <Move size={10} className="text-indigo-400" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      {movingEvent && (
        <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Reschedule</h2>
              <button onClick={() => setMovingEvent(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleReschedule} className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl mb-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Session</p>
                <p className="font-bold text-slate-800 text-sm">{movingEvent.title}</p>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">New Date</label>
                <input type="date" required value={moveDate} onChange={e => setMoveDate(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 font-bold outline-none focus:border-indigo-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Start Time</label>
                <input type="time" required value={moveTime} onChange={e => setMoveTime(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 font-bold outline-none focus:border-indigo-600" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 mt-4">Update Task</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Commitment Modal */}
      {showCommitmentForm && (
        <div className="fixed inset-0 z-[200] bg-white/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">New Commitment</h2>
              <button onClick={() => setShowCommitmentForm(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddCommitment} className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Event Title</label>
                <input required value={comTitle} onChange={e => setComTitle(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-indigo-600" placeholder="E.g. Yoga, Part-time Work" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Date</label>
                <input type="date" required value={comDate} onChange={e => setComDate(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-indigo-600" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Start</label>
                  <input type="time" required value={comStart} onChange={e => setComStart(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-indigo-600" />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">End</label>
                  <input type="time" required value={comEnd} onChange={e => setComEnd(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-indigo-600" />
                </div>
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-slate-100 mt-4">Save To Planner</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
