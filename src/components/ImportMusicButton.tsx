import { useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { AlertCircle, CheckCircle2, Loader2, Upload } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import {
  createImportedSongs,
  filterSupportedAudioPaths,
  SUPPORTED_AUDIO_EXTENSIONS,
} from '../utils/localMusic';
import { logger } from '../utils/logger';

type ImportStatus = {
  tone: 'idle' | 'success' | 'warning' | 'error';
  message: string;
};

export function ImportMusicButton() {
  const saveImportedSongs = usePlayerStore((state) => state.saveImportedSongs);
  const [isImporting, setIsImporting] = useState(false);
  const [status, setStatus] = useState<ImportStatus>({
    tone: 'idle',
    message: '',
  });

  const handleImport = async () => {
    if (!isTauri()) {
      setStatus({
        tone: 'warning',
        message: '本地音乐导入仅桌面端支持',
      });
      logger.info('Local import ignored outside Tauri runtime');
      return;
    }

    setIsImporting(true);
    setStatus({ tone: 'idle', message: '' });

    try {
      const { open } = await import('@tauri-apps/plugin-dialog');
      const selected = await open({
        multiple: true,
        directory: false,
        filters: [
          {
            name: 'Audio',
            extensions: SUPPORTED_AUDIO_EXTENSIONS,
          },
        ],
      });

      const selectedPaths = Array.isArray(selected) ? selected : selected ? [selected] : [];
      logger.info('Native file dialog resolved', { selectedCount: selectedPaths.length });

      if (selectedPaths.length === 0) {
        setStatus({ tone: 'idle', message: '' });
        return;
      }

      const supportedPaths = filterSupportedAudioPaths(selectedPaths);
      const unsupportedCount = selectedPaths.length - supportedPaths.length;

      if (supportedPaths.length === 0) {
        setStatus({
          tone: 'warning',
          message: `未找到支持的音频文件。支持格式：${SUPPORTED_AUDIO_EXTENSIONS.join(', ')}`,
        });
        logger.warn('No supported audio files selected', { selectedPaths });
        return;
      }

      const importedSongs = await createImportedSongs(supportedPaths);
      const result = await saveImportedSongs(importedSongs);
      const details = [
        result.saved > 0 ? `成功导入 ${result.saved} 首` : '',
        result.skipped > 0 ? `跳过重复 ${result.skipped} 首` : '',
        result.parseFailed > 0 ? `解析失败 ${result.parseFailed} 首，已使用 fallback 信息` : '',
        unsupportedCount > 0 ? `不支持 ${unsupportedCount} 个文件` : '',
      ].filter(Boolean);

      setStatus({
        tone: result.saved > 0 ? 'success' : 'warning',
        message: details.join('；') || '没有新的歌曲需要导入',
      });
      logger.info('Local music import completed', {
        importedCount: result.saved,
        duplicateCount: result.skipped,
        parseFailed: result.parseFailed,
        unsupportedCount,
      });
    } catch (error) {
      logger.error('Local music import failed', error);
      setStatus({
        tone: 'error',
        message: error instanceof Error ? error.message : '导入失败，请重试',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const StatusIcon = status.tone === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className="relative flex flex-col items-start gap-2 sm:items-end">
      <button
        className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isImporting}
        onClick={handleImport}
        type="button"
      >
        {isImporting ? <Loader2 className="animate-spin" size={17} /> : <Upload size={17} />}
        <span>{isImporting ? '导入中' : '导入音乐'}</span>
      </button>

      {status.message ? (
        <div className="absolute right-0 top-12 z-30 flex w-72 items-start gap-2 rounded-2xl border border-zinc-200 bg-white p-3 text-xs text-zinc-600 shadow-soft">
          <StatusIcon
            className={
              status.tone === 'success'
                ? 'mt-0.5 shrink-0 text-[#2f8f6f]'
                : 'mt-0.5 shrink-0 text-[#f04f5f]'
            }
            size={16}
          />
          <span className="leading-5">{status.message}</span>
        </div>
      ) : null}
    </div>
  );
}
