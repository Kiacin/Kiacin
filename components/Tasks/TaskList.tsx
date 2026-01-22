
import React, { useState } from 'react';
import { Task, TaskDifficulty, EisenhowerQuadrant } from '../../types';
import { storageService } from '../../services/storageService';
import { geminiService } from '../../services/geminiService';
import { Plus, Trash2, Brain, AlertCircle, Clock, X } from 'lucide-react';
import { QUADRANT_COLORS } from '../../constants';

interface TaskListProps {
  tasks: Task[];
  userId: string;
  onTasksUpdated: () => void;
}

export default function TaskList({ tasks, userId, onTasksUpdated }: TaskListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [analyzingTaskId, setAnalyzingTaskId] = useState<string | null>(null);
  
  // New Task State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(TaskDifficulty.MEDIUM);
  const [estimatedHours, setEstimatedHours] = useState(1);

  // Analysis State
  const [analysisStep, setAnalysisStep] = useState(0);
  const [answers, setAnswers] = useState({ urgency: '', importance: '', pressure: '' });
  const [isClassifying, setIsClassifying] = useState(false);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: Task = {
      id: crypto.randomUUID(),
      userId,
      title,
      description,
      deadline,
      difficulty,
      estimatedHours,
      isAnalyzed: false,
      createdAt: Date.now()
    };
    storageService.saveTask(newTask);
    onTasksUpdated();
    setShowAddForm(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    setDifficulty(TaskDifficulty.MEDIUM);
    setEstimatedHours(1);
  };

  const startAnalysis = (task: Task) => {
    setAnalyzingTaskId(task.id);
    setAnalysisStep(1);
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
        alert("Failed to classify task. Please try again.");
      }
    }
    setIsClassifying(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this task? This action cannot be undone.")) {
      storageService.deleteTask(id);
      onTasksUpdated();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Academic Tasks</h1>
          <p className="text-slate-500">Manage and analyze your workload</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-100 flex items-center gap-2 font-bold transition-all"
        >
          <Plus size={20} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
            <p className="text-slate-400 font-medium">Your task list is empty. Add a task to start prioritizing.</p>
          </div>
        ) : (
          tasks.sort((a,b) => b.createdAt - a.createdAt).map(task => (
            <div key={task.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-indigo-300 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-bold text-lg text-slate-800">{task.title}</h3>
                  {task.isAnalyzed ? (
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${QUADRANT_COLORS[task.quadrant!] || 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                      {task.quadrant}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      Unprioritized
                    </span>
                  )}
                </div>
                <p className="text-slate-500 text-sm line-clamp-1">{task.description}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={14} />
                    {task.deadline || 'No deadline'}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <AlertCircle size={14} />
                    {task.difficulty}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => startAnalysis(task)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors font-semibold text-sm ${task.isAnalyzed ? 'bg-slate-50 text-slate-500 hover:bg-slate-100' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
                >
                  <Brain size={16} />
                  {task.isAnalyzed ? 'Re-analyze' : 'Analyze'}
                </button>
                <button 
                  onClick={() => handleDelete(task.id)}
                  className="p-2 text-slate-300 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">New Academic Task</h2>
              <button onClick={() => setShowAddForm(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Subject / Title</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800" placeholder="E.g. Biology Lab Report" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none h-24 text-slate-800" placeholder="What needs to be done?" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Deadline</label>
                  <input type="date" required value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Hours Est.</label>
                  <input type="number" required min="1" max="20" value={estimatedHours} onChange={e => setEstimatedHours(parseInt(e.target.value))} className="w-full bg-white px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Difficulty</label>
                <div className="flex gap-2">
                  {[TaskDifficulty.EASY, TaskDifficulty.MEDIUM, TaskDifficulty.HARD].map(d => (
                    <button 
                      key={d} type="button"
                      onClick={() => setDifficulty(d)}
                      className={`flex-1 py-2 rounded-xl border font-semibold text-sm transition-all ${difficulty === d ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all mt-4">
                Save Task
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Analysis Wizard Modal */}
      {analyzingTaskId && (
        <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-lg flex items-center justify-center p-4 text-center">
          <div className="bg-white w-full max-w-lg rounded-3xl p-10 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden relative">
            <div className="relative z-10">
              {isClassifying ? (
                <div className="py-12 flex flex-col items-center">
                  <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing with AI...</h2>
                  <p className="text-slate-500">Wait a moment while we prioritize your task.</p>
                </div>
              ) : (
                <>
                  <div className="mb-8 text-left">
                    <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase mb-4 tracking-wider">
                      Step {analysisStep} of 3
                    </span>
                    {analysisStep === 1 && (
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">How soon is the deadline?</h2>
                        <div className="space-y-3">
                          {["It's due in the next 24-48 hours", "It's due later this week", "It's due next week or later"].map(opt => (
                            <QuestionButton key={opt} active={answers.urgency === opt} onClick={() => { setAnswers({...answers, urgency: opt}); setAnalysisStep(2); }} label={opt} />
                          ))}
                        </div>
                      </div>
                    )}
                    {analysisStep === 2 && (
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">How critical is this for your grade?</h2>
                        <div className="space-y-3">
                          {["High impact (Exam, major project)", "Medium impact (Quiz, regular homework)", "Low impact (Optional reading, small task)"].map(opt => (
                            <QuestionButton key={opt} active={answers.importance === opt} onClick={() => { setAnswers({...answers, importance: opt}); setAnalysisStep(3); }} label={opt} />
                          ))}
                        </div>
                      </div>
                    )}
                    {analysisStep === 3 && (
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">How are you feeling about this task?</h2>
                        <div className="space-y-3">
                          {["I'm feeling stressed/overwhelmed", "I'm concerned but capable", "I'm calm, it's manageable"].map(opt => (
                            <QuestionButton key={opt} active={answers.pressure === opt} onClick={() => setAnswers({...answers, pressure: opt})} label={opt} />
                          ))}
                        </div>
                        <button 
                          disabled={!answers.pressure}
                          onClick={handleAnalysisSubmit}
                          className="mt-8 w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-100"
                        >
                          Confirm & Classify
                        </button>
                      </div>
                    )}
                  </div>
                  <button onClick={() => setAnalyzingTaskId(null)} className="text-slate-400 font-medium text-sm hover:text-slate-600 px-4 py-2 hover:bg-slate-50 rounded-lg transition-colors">Cancel Analysis</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const QuestionButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full p-4 rounded-xl border-2 text-left transition-all font-semibold ${active ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-slate-100 hover:border-slate-300 text-slate-600 bg-white'}`}
  >
    {label}
  </button>
);
