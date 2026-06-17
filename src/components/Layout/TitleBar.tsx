import React, { useState, useEffect } from 'react';
import type { PageKey } from './Sidebar';
import './TitleBar.css';

const pageTitles: Record<PageKey, string> = {
  dashboard: '主控面板',
  scanner: '安全扫描',
  quarantine: '隔离区',
  monitor: '实时监控',
  logs: '扫描日志',
  settings: '系统设置',
};

interface TitleBarProps {
  currentPage: PageKey;
}

export default function TitleBar({ currentPage }: TitleBarProps) {
  const [time, setTime] = useState(formatTime());

  useEffect(() => {
    const timer = setInterval(() => setTime(formatTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="titlebar">
      <h1 className="titlebar-title">{pageTitles[currentPage]}</h1>
      <div className="titlebar-right">
        <span className="titlebar-time">{time}</span>
      </div>
    </header>
  );
}

function formatTime(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}
