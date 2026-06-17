import React, { useEffect, useState } from 'react';
import { QuarantineIcon, RestoreIcon, TrashIcon } from '../components/icons';
import StatusBadge from '../components/StatusBadge';
import useQuarantine from '../hooks/useQuarantine';
import './Quarantine.css';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

export default function Quarantine() {
  const { files, loading, fetchFiles, restoreFile, deleteFile, batchDelete } = useQuarantine();
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  function toggleSelect(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === files.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(files.map((f) => f.id)));
    }
  }

  function handleBatchDelete() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    batchDelete(ids);
    setSelected(new Set());
  }

  if (!loading && files.length === 0) {
    return (
      <div className="quarantine">
        <div className="quarantine-empty">
          <QuarantineIcon size={64} color="var(--text-dim)" />
          <p>隔离区为空</p>
        </div>
      </div>
    );
  }

  return (
    <div className="quarantine">
      <div className="quarantine-toolbar">
        <div className="quarantine-toolbar-left">
          <label className="checkbox-wrapper">
            <input
              type="checkbox"
              checked={files.length > 0 && selected.size === files.length}
              onChange={toggleAll}
            />
            <span>全选</span>
          </label>
          <span className="quarantine-count">
            共 {files.length} 个文件{selected.size > 0 && `，已选 ${selected.size} 个`}
          </span>
        </div>
        {selected.size > 0 && (
          <button className="btn btn-danger btn-sm" onClick={handleBatchDelete}>
            <TrashIcon size={14} />
            批量删除
          </button>
        )}
      </div>

      <div className="quarantine-table">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>文件名</th>
                <th>原路径</th>
                <th>大小</th>
                <th>威胁类型</th>
                <th>隔离时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(file.id)}
                      onChange={() => toggleSelect(file.id)}
                    />
                  </td>
                  <td>{file.file_name}</td>
                  <td>
                    <span className="text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
                      {file.original_path}
                    </span>
                  </td>
                  <td>
                    <span className="quarantine-file-size">{formatFileSize(file.file_size)}</span>
                  </td>
                  <td>
                    <StatusBadge level="danger" label={file.threat_name} />
                  </td>
                  <td>
                    <span style={{ fontSize: 'var(--font-size-sm)' }}>{file.quarantined_at}</span>
                  </td>
                  <td>
                    <div className="quarantine-actions">
                      <button
                        className="btn-icon"
                        title="恢复文件"
                        onClick={() => restoreFile(file.id)}
                      >
                        <RestoreIcon size={16} />
                      </button>
                      <button
                        className="btn-icon"
                        title="永久删除"
                        onClick={() => deleteFile(file.id)}
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
