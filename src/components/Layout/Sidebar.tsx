import React from 'react';
import {
  ShieldIcon,
  DashboardIcon,
  ScanIcon,
  QuarantineIcon,
  MonitorIcon,
  LogIcon,
  SettingsIcon,
} from '../icons';
import './Sidebar.css';

export type PageKey = 'dashboard' | 'scanner' | 'quarantine' | 'monitor' | 'logs' | 'settings';

interface SidebarProps {
  currentPage: PageKey;
  onPageChange: (page: PageKey) => void;
}

const navItems: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: '主控面板', icon: <DashboardIcon size={18} /> },
  { key: 'scanner', label: '安全扫描', icon: <ScanIcon size={18} /> },
  { key: 'quarantine', label: '隔离区', icon: <QuarantineIcon size={18} /> },
  { key: 'monitor', label: '实时监控', icon: <MonitorIcon size={18} /> },
  { key: 'logs', label: '扫描日志', icon: <LogIcon size={18} /> },
  { key: 'settings', label: '系统设置', icon: <SettingsIcon size={18} /> },
];

export default function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <ShieldIcon size={28} color="var(--color-accent)" />
        <span className="sidebar-brand-name">东方棱盾</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <div
            key={item.key}
            className={`sidebar-nav-item${currentPage === item.key ? ' active' : ''}`}
            onClick={() => onPageChange(item.key)}
          >
            {item.icon}
            <span className="sidebar-nav-label">{item.label}</span>
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="sidebar-version">v1.0.0</span>
      </div>
    </aside>
  );
}
