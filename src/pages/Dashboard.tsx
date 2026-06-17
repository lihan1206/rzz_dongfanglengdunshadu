import React, { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { ShieldIcon, ScanIcon, FileIcon, WarningIcon, CheckIcon, MonitorIcon, QuarantineIcon } from '../components/icons';
import StatCard from '../components/StatCard';
import './Dashboard.css';

interface DashboardStats {
  total_scans: number;
  total_threats: number;
  quarantine_count: number;
  last_scan_time: string | null;
  protection_active: boolean;
  signature_version: string;
}

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats>({
    total_scans: 0,
    total_threats: 0,
    quarantine_count: 0,
    last_scan_time: null,
    protection_active: true,
    signature_version: '',
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await invoke<DashboardStats>('get_dashboard_stats');
      setStats(data);
    } catch (e) {
      console.error('加载仪表盘数据失败:', e);
    }
  }

  async function toggleProtection() {
    try {
      await invoke('toggle_monitor', { enable: !stats.protection_active });
      setStats((prev) => ({ ...prev, protection_active: !prev.protection_active }));
    } catch (e) {
      console.error('切换防护失败:', e);
    }
  }

  const statusLevel = stats.total_threats === 0 ? 'safe' : stats.total_threats <= 3 ? 'warning' : 'danger';
  const statusText = statusLevel === 'safe' ? '系统安全' : statusLevel === 'warning' ? '存在风险' : '存在威胁';
  const statusRingClass = statusLevel === 'safe' ? '' : statusLevel === 'warning' ? ' dashboard-shield-ring--warning' : ' dashboard-shield-ring--danger';
  const shieldColor = statusLevel === 'safe' ? 'var(--color-safe)' : statusLevel === 'warning' ? 'var(--color-warning)' : 'var(--color-danger)';

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <div className="dashboard-shield-wrapper">
          <div className={`dashboard-shield-ring${statusRingClass}`} />
          <ShieldIcon size={64} color={shieldColor} />
        </div>
        <div className={`dashboard-status-text dashboard-status-text--${statusLevel}`}>
          {statusText}
        </div>
        <div className="dashboard-last-scan">
          {stats.last_scan_time ? `上次扫描: ${stats.last_scan_time}` : '暂未进行过扫描'}
        </div>
      </div>

      <div className="dashboard-stats">
        <StatCard
          icon={<FileIcon size={22} />}
          value={stats.total_scans.toLocaleString()}
          label="已完成扫描"
          colorScheme="accent"
        />
        <StatCard
          icon={<WarningIcon size={22} />}
          value={stats.total_threats}
          label="发现威胁"
          colorScheme={stats.total_threats > 0 ? 'danger' : 'safe'}
        />
        <StatCard
          icon={<CheckIcon size={22} />}
          value={stats.total_threats > stats.quarantine_count ? stats.quarantine_count : stats.total_threats}
          label="已处理"
          colorScheme="safe"
        />
        <StatCard
          icon={<QuarantineIcon size={22} />}
          value={stats.quarantine_count}
          label="隔离文件"
          colorScheme="warning"
        />
      </div>

      <div className="dashboard-actions">
        <div className="dashboard-action-card" onClick={() => onNavigate('scanner')}>
          <ScanIcon size={32} />
          <span className="dashboard-action-label">快速扫描</span>
          <span className="dashboard-action-desc">扫描关键系统区域</span>
        </div>
        <div className="dashboard-action-card" onClick={() => onNavigate('scanner')}>
          <ScanIcon size={32} />
          <span className="dashboard-action-label">全盘扫描</span>
          <span className="dashboard-action-desc">全面深度扫描所有磁盘</span>
        </div>
      </div>

      <div className="dashboard-protection">
        <div className="dashboard-protection-left">
          <div className={`dashboard-protection-icon${stats.protection_active ? '' : ' dashboard-protection-icon--off'}`}>
            <MonitorIcon size={22} />
          </div>
          <div>
            <div className="dashboard-protection-label">实时防护</div>
            <div className="dashboard-protection-desc">
              {stats.protection_active ? '实时监控文件变动，拦截威胁' : '实时防护已关闭'}
            </div>
          </div>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={stats.protection_active} onChange={toggleProtection} />
          <span className="toggle-slider" />
        </label>
      </div>
    </div>
  );
}
