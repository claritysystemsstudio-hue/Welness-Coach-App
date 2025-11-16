import React, { createContext, useMemo, useState } from 'react';

export type DailyLog = {
  date: string;
  mood: number;
  completedTasks: string[];
  notes?: string;
};

export type TrackingContextValue = {
  dailyLogs: DailyLog[];
  addLog: (log: DailyLog) => void;
  getTodayLog: () => DailyLog | undefined;
  getLogByDate: (date: string) => DailyLog | undefined;
  getStreak: () => number;
  clearLogs: () => void;
};

const getTodayDateString = () => new Date().toISOString().split('T')[0];

export const TrackingContext = createContext<TrackingContextValue>({
  dailyLogs: [],
  addLog: () => {},
  getTodayLog: () => undefined,
  getLogByDate: () => undefined,
  getStreak: () => 0,
  clearLogs: () => {},
});

export const TrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);

  const addLog = (log: DailyLog) => {
    setDailyLogs((prev) => {
      const existingIndex = prev.findIndex((l) => l.date === log.date);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = log;
        return updated;
      }
      return [...prev, log].sort((a, b) => b.date.localeCompare(a.date));
    });
  };

  const getTodayLog = () => {
    const today = getTodayDateString();
    return dailyLogs.find((l) => l.date === today);
  };

  const getLogByDate = (date: string) => dailyLogs.find((l) => l.date === date);

  const getStreak = () => {
    if (dailyLogs.length === 0) return 0;

    const sortedLogs = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date));
    const today = getTodayDateString();
    
    if (sortedLogs[0].date !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      if (sortedLogs[0].date !== yesterdayStr) return 0;
    }

    let streak = 0;
    let currentDate = new Date(sortedLogs[0].date);

    for (const log of sortedLogs) {
      const logDate = new Date(log.date);
      const diffDays = Math.floor((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
        currentDate = logDate;
      } else {
        break;
      }
    }

    return streak;
  };

  const clearLogs = () => setDailyLogs([]);

  const value = useMemo(
    () => ({ dailyLogs, addLog, getTodayLog, getLogByDate, getStreak, clearLogs }),
    [dailyLogs]
  );

  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
};

export const useTracking = () => React.useContext(TrackingContext);
