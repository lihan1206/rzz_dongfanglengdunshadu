import React from 'react';
import { PauseIcon, PlayIcon, StopIcon } from './icons';
import './ScanProgress.css';

interface ScanProgressProps {
  percent: number;
  scannedCount: number;
  threatCount: number;
  currentFile: string;
  status: string;
  paused?: boolean;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
}

export default function ScanProgress({
  percent,
  scannedCount,
  threatCount,
  currentFile,
  status,
  paused,
  onPause,
  onResume,
  onCancel,
}: ScanProgressProps) {
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - Math.min(percent, 100) / 100);

  return (
    <div className="scan-progress">
      <div className="scan-progress-ring-wrapper">
        {!paused && <div className="scan-progress-ripple" />}
        <svg className="scan-progress-ring" viewBox="0 0 180 180">
          <circle className="scan-progress-ring-bg" cx="90" cy="90" r={radius} />
          <circle
            className="scan-progress-ring-fg"
            cx="90"
            cy="90"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
          />
        </svg>
        <div className="scan-progress-percent">
          <span className="scan-progress-percent-number">{Math.round(percent)}</span>
          <span className="scan-progress-percent-label">%</span>
        </div>
      </div>

      <div className="scan-progress-status">{status}</div>
      <div className="scan-progress-current-file" title={currentFile}>
        {currentFile}
      </div>

      <div className="scan-progress-stats">
        <div className="scan-progress-stat">
          <div className="scan-progress-stat-value">{scannedCount.toLocaleString()}</div>
          <div className="scan-progress-stat-label">已扫描</div>
        </div>
        <div className={`scan-progress-stat${threatCount > 0 ? ' scan-progress-stat--threats' : ''}`}>
          <div className="scan-progress-stat-value">{threatCount}</div>
          <div className="scan-progress-stat-label">发现威胁</div>
        </div>
      </div>

      <div className="scan-progress-controls">
        {paused ? (
          <button className="btn btn-primary" onClick={onResume}>
            <PlayIcon size={16} />
            继续
          </button>
        ) : (
          <button className="btn btn-outline" onClick={onPause}>
            <PauseIcon size={16} />
            暂停
          </button>
        )}
        <button className="btn btn-danger" onClick={onCancel}>
          <StopIcon size={16} />
          取消
        </button>
      </div>
    </div>
  );
}
