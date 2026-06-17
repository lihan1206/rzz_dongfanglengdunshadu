import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

export interface MonitorEvent {
  id: string;
  event_type: string;
  file_path: string;
  timestamp: string;
  detail: string;
}

interface MonitorStatus {
  active: boolean;
  monitored_paths: string[];
}

export default function useMonitor() {
  const [active, setActive] = useState(false);
  const [watchedPaths, setWatchedPaths] = useState<string[]>([]);
  const [events, setEvents] = useState<MonitorEvent[]>([]);

  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let unlisten: (() => void) | null = null;

    const setup = async () => {
      unlisten = await listen<MonitorEvent>('monitor-event', (ev) => {
        if (cancelled) return;
        setEvents((prev) => [ev.payload, ...prev].slice(0, 200));
      });
    };
    setup();

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const status = await invoke<MonitorStatus>('get_monitor_status');
      setActive(status.active);
      setWatchedPaths(status.monitored_paths);
    } catch (e) {
      console.error('获取监控状态失败:', e);
    }
  }, []);

  const toggle = useCallback(async () => {
    try {
      const newState = !active;
      await invoke('toggle_monitor', { enable: newState });
      setActive(newState);
    } catch (e) {
      console.error('切换监控失败:', e);
    }
  }, [active]);

  const addPath = useCallback(async (path: string) => {
    try {
      await invoke('add_monitor_path', { path });
      setWatchedPaths((prev) => [...prev, path]);
    } catch (e) {
      console.error('添加监控路径失败:', e);
    }
  }, []);

  const removePath = useCallback(async (path: string) => {
    try {
      await invoke('remove_monitor_path', { path });
      setWatchedPaths((prev) => prev.filter((p) => p !== path));
    } catch (e) {
      console.error('移除监控路径失败:', e);
    }
  }, []);

  const fetchEvents = useCallback(async () => {
    try {
      const list = await invoke<MonitorEvent[]>('get_monitor_events');
      setEvents(list);
    } catch (e) {
      console.error('获取监控事件失败:', e);
    }
  }, []);

  return {
    active,
    watchedPaths,
    events,
    toggle,
    addPath,
    removePath,
    fetchEvents,
    fetchStatus,
  };
}
