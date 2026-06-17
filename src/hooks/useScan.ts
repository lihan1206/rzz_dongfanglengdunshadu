import { useState, useEffect, useCallback, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import type { ThreatInfo } from '../components/ThreatCard';

export type ScanMode = 'quick' | 'full' | 'custom';
export type ScanPhase = 'idle' | 'scanning' | 'paused' | 'completed';

interface ScanProgress {
  percent: number;
  scanned_count: number;
  threat_count: number;
  current_file: string;
  status: string;
}

interface ScanCompletedPayload {
  scan_id: number;
  total_files: number;
  threats_found: number;
  status: string;
  duration_secs?: number;
}

interface ScanResult {
  total_scanned: number;
  threats_found: number;
  duration_secs: number;
  threats: ThreatInfo[];
}

export default function useScan() {
  const [phase, setPhase] = useState<ScanPhase>('idle');
  const [mode, setMode] = useState<ScanMode>('quick');
  const [progress, setProgress] = useState<ScanProgress>({
    percent: 0,
    scanned_count: 0,
    threat_count: 0,
    current_file: '',
    status: '准备扫描',
  });
  const [result, setResult] = useState<ScanResult | null>(null);
  const [threats, setThreats] = useState<ThreatInfo[]>([]);
  const unlistenRef = useRef<(() => void) | null>(null);

  const threatsRef = useRef(threats);
  useEffect(() => {
    threatsRef.current = threats;
  }, [threats]);

  useEffect(() => {
    let cancelled = false;
    let unlistenProg: (() => void) | null = null;
    let unlistenComp: (() => void) | null = null;

    const setupListeners = async () => {
      unlistenProg = await listen<ScanProgress>('scan-progress', (event) => {
        if (cancelled) return;
        setProgress(event.payload);
      });
      unlistenComp = await listen<ScanCompletedPayload>('scan-completed', async (event) => {
        if (cancelled) return;
        const p = event.payload;
        if (p.status === 'cancelled') {
           setPhase('idle');
           return;
        }
        try {
          const fetchedThreats = await invoke<ThreatInfo[]>('get_threats_by_scan', { scanId: p.scan_id });
          setThreats(fetchedThreats || []);
        } catch(e) {}
        setResult({
          total_scanned: p.total_files,
          threats_found: p.threats_found,
          duration_secs: p.duration_secs || 0,
          threats: []
        });
        setPhase('completed');
      });
    };

    setupListeners();

    return () => {
      cancelled = true;
      if (unlistenProg) unlistenProg();
      if (unlistenComp) unlistenComp();
    };
  }, []);

  const startScan = useCallback(async (scanMode: ScanMode, customPath?: string) => {
    setMode(scanMode);
    setPhase('scanning');
    setResult(null);
    setThreats([]);
    setProgress({
      percent: 0,
      scanned_count: 0,
      threat_count: 0,
      current_file: '',
      status: '正在扫描...',
    });

    try {
      if (scanMode === 'quick') {
        await invoke('start_quick_scan');
      } else if (scanMode === 'full') {
        await invoke('start_full_scan');
      } else if (scanMode === 'custom') {
        await invoke('start_custom_scan', { path: customPath || '' });
      }
    } catch (e) {
      console.error('扫描出错:', e);
      setPhase('idle');
    }
  }, []);

  const pauseScan = useCallback(async () => {
    try {
      await invoke('pause_scan');
      setPhase('paused');
    } catch (e) {
      console.error('暂停失败:', e);
    }
  }, []);

  const resumeScan = useCallback(async () => {
    try {
      await invoke('resume_scan');
      setPhase('scanning');
    } catch (e) {
      console.error('恢复失败:', e);
    }
  }, []);

  const cancelScan = useCallback(async () => {
    try {
      await invoke('cancel_scan');
      setPhase('idle');
    } catch (e) {
      console.error('取消失败:', e);
    }
  }, []);

  const handleThreat = useCallback(async (action: 'quarantine' | 'delete' | 'ignore', threatId: string | number) => {
    try {
      const threat = threatsRef.current.find(t => String(t.id) === String(threatId));
      if (!threat) return;
      if (action === 'quarantine') {
        await invoke('quarantine_threat', { filePath: threat.file_path, threatName: threat.threat_name });
      }
      // For delete/ignore, we just remove from UI for now, or you can implement backend logic.
      setThreats((prev) => prev.filter((t) => String(t.id) !== String(threatId)));
    } catch (e) {
      console.error('处理威胁失败:', e);
    }
  }, []);

  const resetScan = useCallback(() => {
    setPhase('idle');
    setResult(null);
    setThreats([]);
    setProgress({
      percent: 0,
      scanned_count: 0,
      threat_count: 0,
      current_file: '',
      status: '准备扫描',
    });
  }, []);

  return {
    phase,
    mode,
    progress,
    result,
    threats,
    startScan,
    pauseScan,
    resumeScan,
    cancelScan,
    handleThreat,
    resetScan,
  };
}
