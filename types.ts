
export enum EisenhowerQuadrant {
  DO_FIRST = 'Do First', // Urgent & Important
  SCHEDULE = 'Schedule', // Not Urgent & Important
  DELEGATE = 'Delegate', // Urgent & Not Important
  ELIMINATE = 'Eliminate' // Not Urgent & Not Important
}

export enum TaskDifficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export enum TaskImportance {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  deadline: string;
  examDate?: string;
  difficulty: TaskDifficulty;
  importance: TaskImportance;
  estimatedHours: number;
  quadrant?: EisenhowerQuadrant;
  reasoning?: string;
  isAnalyzed: boolean;
  createdAt: number;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  taskId?: string; 
  title: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  day: string;       // Monday, Tuesday, etc. (Legacy)
  date: string;      // YYYY-MM-DD
  isCommitment?: boolean;
}

export interface User {
  id: string;
  username: string;
  studentId: string;
  email: string;
  password?: string;
  bio?: string;
  avatarColor?: string;
  createdAt: number;
}

export interface AppData {
  users: User[];
  tasks: Task[];
  calendar: CalendarEvent[];
}
