import React from 'react';
import './StatusBadge.css';

type StatusLevel = 'safe' | 'suspicious' | 'danger' | 'critical';

const levelLabels: Record<StatusLevel, string> = {
  safe: '安全',
  suspicious: '可疑',
  danger: '危险',
  critical: '严重',
};

interface StatusBadgeProps {
  level: StatusLevel;
  label?: string;
}

export default function StatusBadge({ level, label }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${level}`}>
      <span className="status-badge-dot" />
      {label || levelLabels[level]}
    </span>
  );
}
