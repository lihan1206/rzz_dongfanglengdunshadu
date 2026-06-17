import React, { useEffect, useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { LogIcon, TrashIcon, WarningIcon } from '../components/icons';
import StatusBadge from '../components/StatusBadge';
import './Logs.css';

interface ScanRecord {
  id: string;
  scan_type: string;
  start_time: string;
  total_files: number;
  threats_found: number;
  status: string;
}

interface ThreatRecord {
  id: string;
  file_name: string;
  file_path: string;
  threat_type: string;
  severity: 'safe' | 'suspicious' | 'danger' | 'critical';
}

const scanTypeLabels: Record<string, string> = {
  quick: '快速扫描',
  full: '全盘扫描',
  custom: '自定义扫描',
};

export default function Logs() {
  const [records, setRecords] = useState<ScanRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [threats, setThreats] = useState<ThreatRecord[]>([]);

  const fetchRecords = useCallback(async () => {
    try {
      const list = await invoke<ScanRecord[]>('get_scan_records');
      setRecords(list);
    } catch (e) {
      console.error('获取扫描记录失败:', e);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  async function toggleExpand(id: string) {
    if (expandedId === id) {
      setExpandedId(null);
      setThreats([]);
      return;
    }
    setExpandedId(id);
    try {
      const list = await invoke<ThreatRecord[]>('get_threats_by_scan', { scanId: id });
      setThreats(list);
    } catch (e) {
      console.error('获取威胁详情失败:', e);
      setThreats([]);
    }
  }

  async function clearLogs() {
    try {
      await invoke('clear_scan_logs');
      setRecords([]);
      setExpandedId(null);
    } catch (e) {
      console.error('清除日志失败:', e);
    }
  }

  if (records.length === 0) {
    return (
      <div className="logs">
        <div className="logs-empty">
          <LogIcon size={64} color="var(--text-dim)" />
          <p>暂无扫描记录</p>
        </div>
      </div>
    );
  }

  return (
    <div className="logs">
      <div className="logs-toolbar">
        <h3 className="logs-toolbar-title">扫描历史</h3>
        <button className="btn btn-outline btn-sm" onClick={clearLogs}>
          <TrashIcon size={14} />
          清除日志
        </button>
      </div>

      <div className="logs-list">
        {records.map((rec) => (
          <div className="logs-record" key={rec.id}>
            <div className="logs-record-header" onClick={() => toggleExpand(rec.id)}>
              <div className="logs-record-info">
                <span className="logs-record-type">
                  {scanTypeLabels[rec.scan_type] || rec.scan_type}
                </span>
                <span className="logs-record-meta">{rec.start_time}</span>
                <StatusBadge
                  level={rec.status === 'completed' ? (rec.threats_found > 0 ? 'danger' : 'safe') : 'suspicious'}
                  label={rec.status === 'completed' ? '已完成' : rec.status === 'cancelled' ? '已取消' : rec.status}
                />
              </div>
              <div className="logs-record-stats">
                <span className="logs-record-stat">
                  扫描: <strong>{rec.total_files.toLocaleString()}</strong>
                </span>
                <span className={`logs-record-stat${rec.threats_found > 0 ? ' logs-record-stat--threats' : ''}`}>
                  威胁: <strong>{rec.threats_found}</strong>
                </span>
                <svg
                  className={`logs-record-expand-icon${expandedId === rec.id ? ' logs-record-expand-icon--open' : ''}`}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {expandedId === rec.id && (
              <div className="logs-record-detail">
                {threats.length > 0 ? (
                  <div className="logs-record-threats">
                    {threats.map((t) => (
                      <div className="logs-threat-item" key={t.id}>
                        <WarningIcon size={14} color="var(--color-danger)" />
                        <span className="logs-threat-item-name">{t.file_name}</span>
                        <span className="logs-threat-item-path">{t.file_path}</span>
                        <StatusBadge level={t.severity} label={t.threat_type} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="logs-record-no-threats">本次扫描未发现威胁</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
