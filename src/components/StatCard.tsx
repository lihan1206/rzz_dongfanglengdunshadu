import React from 'react';
import './StatCard.css';

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  colorScheme?: 'accent' | 'safe' | 'warning' | 'danger';
}

export default function StatCard({ icon, value, label, colorScheme = 'accent' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`stat-card-icon stat-card-icon--${colorScheme}`}>
        {icon}
      </div>
      <div className="stat-card-body">
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
      </div>
    </div>
  );
}
