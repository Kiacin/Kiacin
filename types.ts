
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

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  deadline: string;
  difficulty: TaskDifficulty;
  estimatedHours: number;
  quadrant?: EisenhowerQuadrant;
  reasoning?: string;
  isAnalyzed: boolean;
  createdAt: number;
}

export interface CalendarEvent {
  id: string;
  userId: string; // Added to fix commitment visibility
  taskId?: string; 
  title: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  day: string;       // Monday, Tuesday, etc.
  isCommitment?: boolean;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  createdAt: number;
}

export interface AppData {
  users: User[];
  tasks: Task[];
  calendar: CalendarEvent[];
}
