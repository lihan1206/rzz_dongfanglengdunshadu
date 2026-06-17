import React from 'react';
import StatusBadge from './StatusBadge';
import { QuarantineIcon, TrashIcon, CloseIcon } from './icons';
import './ThreatCard.css';

export interface ThreatInfo {
  id: string;
  file_name: string;
  file_path: string;
  threat_type: string;
  severity: 'safe' | 'suspicious' | 'danger' | 'critical';
  detected_at: string;
}

interface ThreatCardProps {
  threat: ThreatInfo;
  onQuarantine?: (id: string) => void;
  onDelete?: (id: string) => void;
  onIgnore?: (id: string) => void;
}

export default function ThreatCard({ threat, onQuarantine, onDelete, onIgnore }: ThreatCardProps) {
  return (
    <div className="threat-card">
      <div className="threat-card-header">
        <div className="threat-card-info">
          <div className="threat-card-filename">{threat.file_name}</div>
          <div className="threat-card-path">{threat.file_path}</div>
        </div>
        <StatusBadge level={threat.severity} />
      </div>
      <div className="threat-card-meta">
        <span className="threat-card-meta-item">
          威胁类型: <strong>{threat.threat_type}</strong>
        </span>
        <span className="threat-card-meta-item">
          检测时间: <strong>{threat.detected_at}</strong>
        </span>
      </div>
      <div className="threat-card-actions">
        {onQuarantine && (
          <button className="btn btn-outline btn-sm" onClick={() => onQuarantine(threat.id)}>
            <QuarantineIcon size={14} />
            隔离
          </button>
        )}
        {onDelete && (
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(threat.id)}>
            <TrashIcon size={14} />
            删除
          </button>
        )}
        {onIgnore && (
          <button className="btn btn-sm" onClick={() => onIgnore(threat.id)}>
            <CloseIcon size={14} />
            忽略
          </button>
        )}
      </div>
    </div>
  );
}
