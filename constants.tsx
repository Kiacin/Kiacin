
import { EisenhowerQuadrant } from './types';

export const QUADRANT_COLORS: Record<string, string> = {
  [EisenhowerQuadrant.DO_FIRST]: 'bg-rose-50 border-rose-200 text-rose-700',
  [EisenhowerQuadrant.SCHEDULE]: 'bg-blue-50 border-blue-200 text-blue-700',
  [EisenhowerQuadrant.DELEGATE]: 'bg-amber-50 border-amber-200 text-amber-700',
  [EisenhowerQuadrant.ELIMINATE]: 'bg-slate-50 border-slate-200 text-slate-500',
};

export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
