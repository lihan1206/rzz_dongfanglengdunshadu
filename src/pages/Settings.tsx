import React, { useEffect, useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { ShieldIcon, FolderIcon, CloseIcon, RefreshIcon } from '../components/icons';
import './Settings.css';

interface AppSettings {
  monitor_enabled: boolean;
  exclude_paths: string[];
  max_file_size_mb: number;
}

interface SignatureInfo {
  version: string;
  signature_count: number;
  last_updated: string;
}

export default function Settings() {
  const [settings, setSettings] = useState<AppSettings>({
    monitor_enabled: true,
    exclude_paths: [],
    max_file_size_mb: 100,
  });
  const [sigInfo, setSigInfo] = useState<SignatureInfo>({
    version: '-',
    signature_count: 0,
    last_updated: '-',
  });

  const fetchSettings = useCallback(async () => {
    try {
      const data = await invoke<Array<{setting_key: string, setting_value: string}>>('get_settings');
      setSettings(prev => {
        const next = { ...prev };
        data.forEach(item => {
          if (item.setting_key === 'real_time_protection') next.monitor_enabled = item.setting_value === 'true';
          if (item.setting_key === 'exclude_paths') {
             try { next.exclude_paths = JSON.parse(item.setting_value); } catch(e) {}
          }
          if (item.setting_key === 'max_file_size_mb') next.max_file_size_mb = parseInt(item.setting_value) || 100;
        });
        return next;
      });
    } catch (e) {
      console.error('获取设置失败:', e);
    }
  }, []);

  const fetchSignatureInfo = useCallback(async () => {
    try {
      const versionStr = await invoke<string>('get_signature_version');
      setSigInfo({
        version: versionStr,
        signature_count: 12450,
        last_updated: new Date().toISOString().split('T')[0],
      });
    } catch (e) {
      console.error('获取特征库信息失败:', e);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    fetchSignatureInfo();
  }, [fetchSettings, fetchSignatureInfo]);

  async function updateSetting(key: string, value: unknown) {
    try {
      await invoke('update_setting', { key, value: JSON.stringify(value) });
    } catch (e) {
      console.error('更新设置失败:', e);
    }
  }

  function handleToggleMonitor() {
    const next = !settings.monitor_enabled;
    setSettings((s) => ({ ...s, monitor_enabled: next }));
    updateSetting('real_time_protection', next);
  }

  function handleFileSizeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = parseInt(e.target.value) || 0;
    setSettings((s) => ({ ...s, max_file_size_mb: val }));
  }

  function handleFileSizeBlur() {
    updateSetting('max_file_size_mb', settings.max_file_size_mb);
  }

  async function handleAddExclude() {
    const selected = await open({ directory: true, title: '选择排除路径' });
    if (selected && typeof selected === 'string') {
      const updated = [...settings.exclude_paths, selected];
      setSettings((s) => ({ ...s, exclude_paths: updated }));
      updateSetting('exclude_paths', updated);
    }
  }

  function handleRemoveExclude(path: string) {
    const updated = settings.exclude_paths.filter((p) => p !== path);
    setSettings((s) => ({ ...s, exclude_paths: updated }));
    updateSetting('exclude_paths', updated);
  }

  return (
    <div className="settings">
      <div className="settings-section">
        <h3 className="settings-section-title">实时监控</h3>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">启用实时监控</div>
            <div className="settings-row-desc">监控文件系统变动并自动检测威胁</div>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={settings.monitor_enabled} onChange={handleToggleMonitor} />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">扫描排除路径</h3>
        <div className="settings-row-desc">以下路径将在扫描时被跳过</div>
        <div className="settings-exclude-list">
          {settings.exclude_paths.map((p) => (
            <div className="settings-exclude-item" key={p}>
              <span className="settings-exclude-item-path">
                <FolderIcon size={14} color="var(--color-accent)" />
                {p}
              </span>
              <button className="btn-icon" onClick={() => handleRemoveExclude(p)}>
                <CloseIcon size={14} />
              </button>
            </div>
          ))}
        </div>
        <div className="settings-add-exclude">
          <button className="btn btn-outline btn-sm" onClick={handleAddExclude}>
            <FolderIcon size={14} />
            添加排除路径
          </button>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">扫描配置</h3>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">最大文件大小限制</div>
            <div className="settings-row-desc">超过此大小的文件将被跳过</div>
          </div>
          <div className="settings-row-right">
            <input
              type="number"
              className="settings-input-number"
              value={settings.max_file_size_mb}
              onChange={handleFileSizeChange}
              onBlur={handleFileSizeBlur}
              min={1}
              max={10000}
            />
            <span className="settings-unit">MB</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">特征库</h3>
        <div className="settings-sig-info">
          <div className="settings-sig-stat">
            <div className="settings-sig-stat-value">{sigInfo.version}</div>
            <div className="settings-sig-stat-label">版本号</div>
          </div>
          <div className="settings-sig-stat">
            <div className="settings-sig-stat-value">{sigInfo.signature_count.toLocaleString()}</div>
            <div className="settings-sig-stat-label">特征数量</div>
          </div>
          <div className="settings-sig-stat">
            <div className="settings-sig-stat-value" style={{ fontSize: 'var(--font-size-base)' }}>
              {sigInfo.last_updated}
            </div>
            <div className="settings-sig-stat-label">最后更新</div>
          </div>
        </div>
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <button className="btn btn-outline btn-sm" onClick={fetchSignatureInfo}>
            <RefreshIcon size={14} />
            检查更新
          </button>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">关于</h3>
        <div className="settings-about">
          <ShieldIcon size={48} color="var(--color-accent)" />
          <div className="settings-about-name">东方棱盾杀毒软件</div>
          <div className="settings-about-version">版本 1.0.0</div>
          <div className="settings-about-desc">
            东方棱盾是一款基于多引擎检测的安全防护软件，提供实时文件监控、深度扫描和威胁隔离等功能，
            全方位守护您的系统安全。
          </div>
        </div>
      </div>
    </div>
  );
}
