import React from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { MonitorIcon, FolderIcon, CloseIcon, RefreshIcon } from '../components/icons';
import useMonitor from '../hooks/useMonitor';
import './Monitor.css';

const eventTypeLabels: Record<string, string> = {
  create: '创建',
  modify: '修改',
  delete: '删除',
  rename: '重命名',
};

export default function Monitor() {
  const { active, watchedPaths, events, toggle, addPath, removePath, fetchEvents } = useMonitor();

  async function handleAddPath() {
    const selected = await open({ directory: true, title: '选择监控目录' });
    if (selected && typeof selected === 'string') {
      addPath(selected);
    }
  }

  return (
    <div className="monitor">
      <div className="monitor-toggle-area">
        <div className="monitor-toggle-info">
          <div className={`monitor-toggle-icon monitor-toggle-icon--${active ? 'on' : 'off'}`}>
            <MonitorIcon size={26} />
          </div>
          <div>
            <div className="monitor-toggle-title">
              <span className={`monitor-status-dot monitor-status-dot--${active ? 'on' : 'off'}`} />
              实时监控{active ? '运行中' : '已停止'}
            </div>
            <div className="monitor-toggle-desc">
              {active ? '正在监控文件系统变动，自动检测潜在威胁' : '开启后将实时监控文件变动'}
            </div>
          </div>
        </div>
        <label className="toggle" style={{ transform: 'scale(1.2)' }}>
          <input type="checkbox" checked={active} onChange={toggle} />
          <span className="toggle-slider" />
        </label>
      </div>

      <div className="monitor-section">
        <div className="monitor-section-header">
          <h3 className="monitor-section-title">监控路径</h3>
          <button className="btn btn-outline btn-sm" onClick={handleAddPath}>
            <FolderIcon size={14} />
            添加路径
          </button>
        </div>
        <div className="monitor-paths">
          {watchedPaths.length === 0 ? (
            <div className="monitor-path-empty">暂未添加监控路径</div>
          ) : (
            watchedPaths.map((p) => (
              <div className="monitor-path-item" key={p}>
                <span className="monitor-path-text">
                  <FolderIcon size={16} color="var(--color-accent)" />
                  {p}
                </span>
                <button className="btn-icon" onClick={() => removePath(p)} title="移除">
                  <CloseIcon size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="monitor-section">
        <div className="monitor-section-header">
          <h3 className="monitor-section-title">事件流</h3>
          <button className="btn-icon" onClick={fetchEvents} title="刷新">
            <RefreshIcon size={16} />
          </button>
        </div>
        <div className="monitor-events">
          {events.length === 0 ? (
            <div className="monitor-events-empty">暂无监控事件</div>
          ) : (
            events.map((ev) => {
              const typeClass = ev.event_type.toLowerCase();
              return (
                <div className="monitor-event-item" key={ev.id}>
                  <span className={`monitor-event-type monitor-event-type--${typeClass}`}>
                    {eventTypeLabels[typeClass] || ev.event_type}
                  </span>
                  <span className="monitor-event-path">{ev.file_path}</span>
                  <span className="monitor-event-time">{ev.timestamp}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
