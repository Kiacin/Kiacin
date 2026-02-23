
import React, { useState } from 'react';
import { Task, TaskDifficulty, EisenhowerQuadrant, TaskImportance } from '../../types';
import { storageService } from '../../services/storageService';
import { geminiService } from '../../services/geminiService';
import { Plus, Trash2, Brain, AlertCircle, Clock, X, Sparkles, CheckCircle2, Circle, Hourglass, ClipboardList, Edit3, Calendar } from 'lucide-react';
import { QUADRANT_COLORS } from '../../constants';

interface TaskListProps {
  tasks: Task[];
  userId: string;
  onTasksUpdated: () => void;
}

export default function TaskList({ tasks, userId, onTasksUpdated }: TaskListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [analyzingTaskId, setAnalyzingTaskId] = useState<string | null>(null);
  const [isBulkAnalyzing, setIsBulkAnalyzing] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [examDate, setExamDate] = useState('');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(TaskDifficulty.MEDIUM);
  const [importance, setImportance] = useState<TaskImportance>(TaskImportance.MEDIUM);
  const [estimatedHours, setEstimatedHours] = useState(1);

  const [analysisStep, setAnalysisStep] = useState(0);
  const [answers, setAnswers] = useState({ urgency: '', importance: '', pressure: '' });
  const [isClassifying, setIsClassifying] = useState(false);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    
    const taskData: Task = {
      id: editingTask ? editingTask.id : crypto.randomUUID(),
      userId,
      title,
      description,
      deadline,
      examDate: examDate || undefined,
      difficulty,
      importance,
      estimatedHours,
      isAnalyzed: editingTask ? editingTask.isAnalyzed : false,
      quadrant: editingTask?.quadrant,
      reasoning: editingTask?.reasoning,
      createdAt: editingTask ? editingTask.createdAt : Date.now()
    };
    
    storageService.saveTask(taskData);
    onTasksUpdated();
    closeForm();
  };

  const closeForm = () => {
    setShowAddForm(false);
    setEditingTask(null);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    setExamDate('');
    setDifficulty(TaskDifficulty.MEDIUM);
    setImportance(TaskImportance.MEDIUM);
    setEstimatedHours(1);
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDeadline(task.deadline);
    setExamDate(task.examDate || '');
    setDifficulty(task.difficulty);
    setImportance(task.importance);
    setEstimatedHours(task.estimatedHours);
    setShowAddForm(true);
  };

  const startAnalysis = (task: Task) => {
    setAnalyzingTaskId(task.id);
    setAnalysisStep(1);
  };

  const handleBulkAnalyze = async () => {
    const tasksToAnalyze = tasks.filter(t => selectedTasks.size > 0 ? selectedTasks.has(t.id) : !t.isAnalyzed);
    
    if (tasksToAnalyze.length === 0) {
      alert("No pending tasks to analyze.");
      return;
    }

    setIsBulkAnalyzing(true);
    try {
      const results = await geminiService.bulkClassifyTasks(tasksToAnalyze);
      results.forEach(res => {
        const task = tasks.find(t => t.id === res.taskId);
        if (task) {
          storageService.saveTask({
            ...task,
            quadrant: res.quadrant,
            reasoning: res.reasoning,
            isAnalyzed: true
          });
        }
      });
      onTasksUpdated();
      setSelectedTasks(new Set());
    } catch (err) {
      console.error(err);
      alert("AI bulk analysis failed.");
    }
    setIsBulkAnalyzing(false);
  };

  const handleAnalysisSubmit = async () => {
    setIsClassifying(true);
    const task = tasks.find(t => t.id === analyzingTaskId);
    if (task) {
      try {
        const result = await geminiService.classifyTask(task, answers);
        storageService.saveTask({
          ...task,
          quadrant: result.quadrant,
          reasoning: result.reasoning,
          isAnalyzed: true
        });
        onTasksUpdated();
        setAnalyzingTaskId(null);
        setAnalysisStep(0);
        setAnswers({ urgency: '', importance: '', pressure: '' });
      } catch (err) {
        alert("Classification failed.");
      }
    }
    setIsClassifying(false);
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedTasks);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedTasks(newSet);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this academic record?")) {
      storageService.deleteTask(id);
      onTasksUpdated(); 
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Academic Tasks</h1>
          <p className="text-slate-500 font-medium text-sm">Manage and prioritize your academic workload.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleBulkAnalyze}
            disabled={isBulkAnalyzing}
            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-6 py-3 rounded-xl border border-emerald-200 flex items-center gap-2 font-black transition-all disabled:opacity-50 text-xs uppercase tracking-widest"
          >
            {isBulkAnalyzing ? <Sparkles className="animate-pulse" size={16} /> : <Brain size={16} />}
            <span>{selectedTasks.size > 0 ? `Process (${selectedTasks.size})` : 'Analyze All Tasks'}</span>
          </button>
          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-100 flex items-center gap-2 font-black transition-all text-xs uppercase tracking-widest"
          >
            <Plus size={18} />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-20 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="text-slate-300" size={32} />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Tasks Empty</p>
          </div>
        ) : (
          tasks.sort((a,b) => b.createdAt - a.createdAt).map(task => (
            <div key={task.id} className={`bg-white p-6 rounded-[1.5rem] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group relative overflow-hidden ${task.examDate ? 'border-rose-300 ring-4 ring-rose-50' : 'border-slate-100'} ${!task.isAnalyzed ? 'border-indigo-100 bg-indigo-50/10' : ''}`}>
              
              <div className="flex items-start gap-5 flex-1">
                <button 
                  onClick={() => toggleSelection(task.id)}
                  className={`mt-1 p-1 rounded-md transition-colors ${selectedTasks.has(task.id) ? 'text-indigo-600' : 'text-slate-200 hover:text-indigo-400'}`}
                >
                  {selectedTasks.has(task.id) ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="font-black text-xl text-slate-800 tracking-tight">{task.title}</h3>
                    {task.isAnalyzed ? (
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full border tracking-tighter ${QUADRANT_COLORS[task.quadrant!]}`}>
                        {task.quadrant}
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full bg-white text-indigo-500 border border-indigo-200 tracking-tighter">
                        AI Pending
                      </span>
                    )}
                    <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 flex items-center gap-1 tracking-tighter border border-indigo-100"><Hourglass size={10} /> {task.estimatedHours}h Needed</span>
                  </div>
                  <p className="text-slate-500 text-sm font-medium line-clamp-1 mb-3">{task.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                      <Clock size={12} className="text-indigo-400" />
                      Due: {task.deadline}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                      <AlertCircle size={12} className="text-indigo-400" />
                      {task.difficulty}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => startAnalysis(task)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest ${task.isAnalyzed ? 'bg-slate-50 text-slate-500 hover:bg-slate-100' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'}`}
                >
                  <Brain size={16} />
                  {task.isAnalyzed ? 'Update Logic' : 'Analyze'}
                </button>
                <button 
                  onClick={() => startEdit(task)}
                  className="p-3 text-slate-400 hover:text-indigo-600 transition-colors hover:bg-indigo-50 rounded-xl"
                  title="Edit Task"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(task.id)}
                  className="p-3 text-slate-200 hover:text-rose-600 transition-colors hover:bg-rose-50 rounded-xl"
                  title="Remove Task"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddForm && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh] relative animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none">
                  {editingTask ? 'Edit Task' : 'Create Task'}
                </h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Feeding the AI Matrix</p>
              </div>
              <button onClick={closeForm} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-indigo-500 outline-none text-slate-700 font-bold" placeholder="E.g. Discrete Math HW" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Detail</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-indigo-500 outline-none h-24 text-slate-700 font-bold" placeholder="Context for the AI..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                    <Calendar size={14} color="#000000" strokeWidth={2.5} /> Deadline 
                  </label>
                  <input type="date" required value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-slate-100 outline-none text-slate-700 font-bold cursor-pointer" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-rose-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                    <Calendar size={14} color="#000000" strokeWidth={2.5} /> Exam Date (Optional)
                  </label>
                  <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-rose-100 outline-none text-slate-700 font-bold cursor-pointer" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-indigo-600 uppercase tracking-widest ml-1 flex items-center gap-1">
                    <Hourglass size={12} /> Time Needed (Hours)
                  </label>
                  <input 
                    type="number" required min="1" max="100"
                    value={estimatedHours} onChange={e => setEstimatedHours(parseInt(e.target.value))} 
                    className="w-full bg-white px-5 py-4 rounded-2xl border-2 border-indigo-100 focus:border-indigo-600 outline-none text-slate-800 font-black text-center text-xl" 
                  />
                  <p className="text-[9px] font-bold text-slate-400 text-center">How much time do you need to study? (hrs/week)</p>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Level of Importance</label>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                    {[TaskImportance.LOW, TaskImportance.MEDIUM, TaskImportance.HIGH].map(imp => (
                      <button 
                        key={imp} type="button"
                        onClick={() => setImportance(imp)}
                        className={`flex-1 py-3 rounded-lg text-[9px] font-black uppercase transition-all ${importance === imp ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                      >
                        {imp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button type="submit" className="w-full nexus-bg-gradient text-white py-5 rounded-2xl font-black shadow-xl hover:opacity-95 transition-all uppercase tracking-[0.25em] text-xs">
                {editingTask ? 'Update Task' : 'Synchronize to Tasks'}
              </button>
            </form>
          </div>
        </div>
      )}

      {isBulkAnalyzing && (
        <div className="fixed inset-0 z-[200] bg-slate-900/50 backdrop-blur-md flex items-center justify-center">
          <div className="bg-white p-12 rounded-[3rem] shadow-2xl flex flex-col items-center gap-6 border border-indigo-50 text-center">
            <Sparkles className="text-indigo-600 animate-bounce" size={56} />
            <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">AI Analyze</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Applying Eisenhower Logic to all nodes...</p>
          </div>
        </div>
      )}

      {analyzingTaskId && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-12 shadow-2xl text-center">
            {isClassifying ? (
              <div className="py-12 flex flex-col items-center">
                <div className="w-20 h-20 border-8 border-indigo-600 border-t-transparent rounded-full animate-spin mb-8" />
                <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Matrix Logic Processing</h2>
              </div>
            ) : (
              <>
                <div className="mb-10 text-left">
                  <span className="inline-block px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase mb-8 tracking-widest">Logic Node {analysisStep} / 3</span>
                  {analysisStep === 1 && (
                    <div className="animate-in slide-in-from-right-4">
                      <h2 className="text-3xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Criticality?</h2>
                      <div className="space-y-3">
                        {["Immediate (< 48h)", "Weekly Goal", "Long-term"].map(opt => (
                          <QuestionButton key={opt} active={answers.urgency === opt} onClick={() => { setAnswers({...answers, urgency: opt}); setAnalysisStep(2); }} label={opt} />
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisStep === 2 && (
                    <div className="animate-in slide-in-from-right-4">
                      <h2 className="text-3xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Academic Value?</h2>
                      <div className="space-y-3">
                        {["Critical Grade", "Important Study", "Routine Admin"].map(opt => (
                          <QuestionButton key={opt} active={answers.importance === opt} onClick={() => { setAnswers({...answers, importance: opt}); setAnalysisStep(3); }} label={opt} />
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisStep === 3 && (
                    <div className="animate-in slide-in-from-right-4">
                      <h2 className="text-3xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Mental Bandwidth?</h2>
                      <div className="space-y-3">
                        {["Stressed", "Alert", "Stable"].map(opt => (
                          <QuestionButton key={opt} active={answers.pressure === opt} onClick={() => setAnswers({...answers, pressure: opt})} label={opt} />
                        ))}
                      </div>
                      <button onClick={handleAnalysisSubmit} className="mt-10 w-full nexus-bg-gradient text-white py-5 rounded-2xl font-black shadow-xl uppercase tracking-[0.2em] text-xs">Execute Matrix</button>
                    </div>
                  )}
                </div>
                <button onClick={() => setAnalyzingTaskId(null)} className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest">Exit</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const QuestionButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void, key?: any }) => (
  <button onClick={onClick} className={`w-full p-6 rounded-2xl border-2 text-left transition-all font-black uppercase text-xs tracking-widest ${active ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-50 hover:border-slate-200 text-slate-400 bg-white'}`}>
    {label}
  </button>
);
