import { useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';

export interface QuarantinedFile {
  id: number;
  file_name: string;
  original_path: string;
  file_size: number;
  threat_name: string;
  quarantined_at: string;
}

export default function useQuarantine() {
  const [files, setFiles] = useState<QuarantinedFile[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await invoke<QuarantinedFile[]>('list_quarantined');
      setFiles(list);
    } catch (e) {
      console.error('获取隔离文件失败:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const restoreFile = useCallback(async (id: number) => {
    try {
      await invoke('restore_quarantined', { itemId: id });
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (e) {
      console.error('恢复文件失败:', e);
    }
  }, []);

  const deleteFile = useCallback(async (id: number) => {
    try {
      await invoke('delete_quarantined', { itemId: id });
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (e) {
      console.error('删除文件失败:', e);
    }
  }, []);

  const batchDelete = useCallback(async (ids: number[]) => {
    try {
      await invoke('batch_delete_quarantined', { itemIds: ids });
      setFiles((prev) => prev.filter((f) => !ids.includes(f.id)));
    } catch (e) {
      console.error('批量删除失败:', e);
    }
  }, []);

  return {
    files,
    loading,
    fetchFiles,
    restoreFile,
    deleteFile,
    batchDelete,
  };
}
