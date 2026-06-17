import React, { useState } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { ScanIcon, FolderIcon, CheckIcon } from '../components/icons';
import ScanProgressView from '../components/ScanProgress';
import ThreatCard from '../components/ThreatCard';
import useScan from '../hooks/useScan';
import type { ScanMode } from '../hooks/useScan';
import './Scanner.css';

const modeOptions: { key: ScanMode; title: string; desc: string }[] = [
  { key: 'quick', title: '快速扫描', desc: '扫描系统关键区域和常见威胁位置，速度较快' },
  { key: 'full', title: '全盘扫描', desc: '深度扫描所有磁盘分区，耗时较长但更彻底' },
  { key: 'custom', title: '自定义扫描', desc: '选择指定目录或文件进行精确扫描' },
];

export default function Scanner() {
  const {
    phase,
    progress,
    result,
    threats,
    startScan,
    pauseScan,
    resumeScan,
    cancelScan,
    handleThreat,
    resetScan,
  } = useScan();

  const [selectedMode, setSelectedMode] = useState<ScanMode>('quick');
  const [customPath, setCustomPath] = useState<string>('');

  async function handleSelectPath() {
    const selected = await open({ directory: true, title: '选择扫描目录' });
    if (selected && typeof selected === 'string') {
      setCustomPath(selected);
    }
  }

  function handleStart() {
    if (selectedMode === 'custom' && !customPath) return;
    startScan(selectedMode, selectedMode === 'custom' ? customPath : undefined);
  }

  if (phase === 'scanning' || phase === 'paused') {
    return (
      <div className="scanner">
        <ScanProgressView
          percent={progress.percent}
          scannedCount={progress.scanned_count}
          threatCount={progress.threat_count}
          currentFile={progress.current_file}
          status={progress.status}
          paused={phase === 'paused'}
          onPause={pauseScan}
          onResume={resumeScan}
          onCancel={cancelScan}
        />
      </div>
    );
  }

  if (phase === 'completed' && result) {
    return (
      <div className="scanner">
        <div className="scanner-result">
          <div className="scanner-result-summary">
            <div className="scanner-result-stat">
              <div className="scanner-result-stat-value">{result.total_scanned.toLocaleString()}</div>
              <div className="scanner-result-stat-label">扫描文件</div>
            </div>
            <div className={`scanner-result-stat${result.threats_found > 0 ? ' scanner-result-stat--threats' : ''}`}>
              <div className="scanner-result-stat-value">{result.threats_found}</div>
              <div className="scanner-result-stat-label">发现威胁</div>
            </div>
            <div className="scanner-result-stat">
              <div className="scanner-result-stat-value">{result.duration_secs}s</div>
              <div className="scanner-result-stat-label">扫描耗时</div>
            </div>
          </div>

          {threats.length > 0 ? (
            <>
              <div className="scanner-threats-header">
                <h3 className="scanner-threats-title">威胁列表 ({threats.length})</h3>
              </div>
              <div className="scanner-threat-list">
                {threats.map((t) => (
                  <ThreatCard
                    key={t.id}
                    threat={t}
                    onQuarantine={(id) => handleThreat('quarantine', id)}
                    onDelete={(id) => handleThreat('delete', id)}
                    onIgnore={(id) => handleThreat('ignore', id)}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="scanner-no-threats">
              <CheckIcon size={48} color="var(--color-safe)" />
              <p style={{ marginTop: 12 }}>扫描完成，未发现威胁</p>
            </div>
          )}

          <div className="scanner-start-area">
            <button className="btn btn-outline" onClick={resetScan}>
              返回
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scanner">
      <div className="scanner-modes">
        {modeOptions.map((opt) => (
          <div
            key={opt.key}
            className={`scanner-mode-card${selectedMode === opt.key ? ' selected' : ''}`}
            onClick={() => setSelectedMode(opt.key)}
          >
            <div className="scanner-mode-icon">
              <ScanIcon size={28} />
            </div>
            <div className="scanner-mode-title">{opt.title}</div>
            <div className="scanner-mode-desc">{opt.desc}</div>
          </div>
        ))}
      </div>

      {selectedMode === 'custom' && (
        <div className="scanner-custom-path">
          <div className="scanner-custom-path-display">
            {customPath ? (
              <>
                <FolderIcon size={16} color="var(--color-accent)" />
                <span style={{ marginLeft: 8 }}>{customPath}</span>
              </>
            ) : (
              '请选择扫描目录...'
            )}
          </div>
          <button className="btn btn-outline" onClick={handleSelectPath}>
            <FolderIcon size={16} />
            浏览
          </button>
        </div>
      )}

      <div className="scanner-start-area">
        <button
          className="btn btn-primary btn-lg"
          onClick={handleStart}
          disabled={selectedMode === 'custom' && !customPath}
        >
          <ScanIcon size={20} />
          开始扫描
        </button>
      </div>
    </div>
  );
}
