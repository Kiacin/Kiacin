
import { User, AppData } from '../types';
import { storageService } from './storageService';

const AUTH_KEY = 'academia_flow_user';

export const authService = {
  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(AUTH_KEY);
    return user ? JSON.parse(user) : null;
  },

  login: (email: string, password?: string): User | null => {
    const data = storageService.getData();
    const user = data.users.find(u => u.email === email);
    if (user) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },

  register: (username: string, email: string, password?: string): User | null => {
    const data = storageService.getData();
    if (data.users.find(u => u.email === email)) return null;

    const newUser: User = {
      id: crypto.randomUUID(),
      username,
      email,
      createdAt: Date.now()
    };

    data.users.push(newUser);
    storageService.saveData(data);
    localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
    return newUser;
  },

  logout: (): void => {
    localStorage.removeItem(AUTH_KEY);
  }
};
