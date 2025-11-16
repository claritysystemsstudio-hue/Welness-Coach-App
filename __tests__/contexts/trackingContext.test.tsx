import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { TrackingProvider, useTracking, DailyLog } from '../../src/contexts/TrackingContext';

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TrackingProvider>{children}</TrackingProvider>
);

describe('TrackingContext', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-11-16'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should start with empty logs', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });
    expect(result.current.dailyLogs).toEqual([]);
  });

  it('should add a daily log', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    const log: DailyLog = {
      date: '2025-11-16',
      mood: 8,
      completedTasks: ['Task 1', 'Task 2'],
    };

    act(() => {
      result.current.addLog(log);
    });

    expect(result.current.dailyLogs).toHaveLength(1);
    expect(result.current.dailyLogs[0]).toEqual(log);
  });

  it('should update existing log for same date', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    const log1: DailyLog = { date: '2025-11-16', mood: 5, completedTasks: ['Task 1'] };
    const log2: DailyLog = { date: '2025-11-16', mood: 8, completedTasks: ['Task 1', 'Task 2'] };

    act(() => {
      result.current.addLog(log1);
      result.current.addLog(log2);
    });

    expect(result.current.dailyLogs).toHaveLength(1);
    expect(result.current.dailyLogs[0].mood).toBe(8);
    expect(result.current.dailyLogs[0].completedTasks).toEqual(['Task 1', 'Task 2']);
  });

  it('should get today log', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    const todayLog: DailyLog = { date: '2025-11-16', mood: 7, completedTasks: [] };
    const yesterdayLog: DailyLog = { date: '2025-11-15', mood: 6, completedTasks: [] };

    act(() => {
      result.current.addLog(todayLog);
      result.current.addLog(yesterdayLog);
    });

    expect(result.current.getTodayLog()).toEqual(todayLog);
  });

  it('should get log by date', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    const log1: DailyLog = { date: '2025-11-14', mood: 5, completedTasks: [] };
    const log2: DailyLog = { date: '2025-11-15', mood: 6, completedTasks: [] };

    act(() => {
      result.current.addLog(log1);
      result.current.addLog(log2);
    });

    expect(result.current.getLogByDate('2025-11-15')).toEqual(log2);
    expect(result.current.getLogByDate('2025-11-14')).toEqual(log1);
    expect(result.current.getLogByDate('2025-11-13')).toBeUndefined();
  });

  it('should calculate streak correctly', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    act(() => {
      result.current.addLog({ date: '2025-11-16', mood: 7, completedTasks: [] });
      result.current.addLog({ date: '2025-11-15', mood: 8, completedTasks: [] });
      result.current.addLog({ date: '2025-11-14', mood: 6, completedTasks: [] });
    });

    expect(result.current.getStreak()).toBe(3);
  });

  it('should return 0 streak if logs are not consecutive', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    act(() => {
      result.current.addLog({ date: '2025-11-16', mood: 7, completedTasks: [] });
      result.current.addLog({ date: '2025-11-13', mood: 8, completedTasks: [] });
    });

    expect(result.current.getStreak()).toBe(1);
  });

  it('should clear all logs', () => {
    const { result } = renderHook(() => useTracking(), { wrapper });

    act(() => {
      result.current.addLog({ date: '2025-11-16', mood: 7, completedTasks: [] });
      result.current.addLog({ date: '2025-11-15', mood: 8, completedTasks: [] });
    });

    expect(result.current.dailyLogs).toHaveLength(2);

    act(() => {
      result.current.clearLogs();
    });

    expect(result.current.dailyLogs).toEqual([]);
  });
});
