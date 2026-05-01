import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function ScanProgressPanel() {
  const scanProgress = usePlayerStore((state) => state.scanProgress);
  const scanError = usePlayerStore((state) => state.scanError);
  const isScanning = usePlayerStore((state) => state.isScanning);

  if (!scanProgress && !scanError) {
    return null;
  }

  const progressValue =
    scanProgress && scanProgress.totalFiles > 0
      ? Math.min(100, Math.round((scanProgress.processed / scanProgress.totalFiles) * 100))
      : 0;
  const StatusIcon = scanError ? AlertCircle : isScanning ? Loader2 : CheckCircle2;

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="flex items-start gap-3">
        <StatusIcon
          className={isScanning ? 'mt-1 shrink-0 animate-spin text-[#2f8f6f]' : scanError ? 'mt-1 shrink-0 text-[#f04f5f]' : 'mt-1 shrink-0 text-[#2f8f6f]'}
          size={18}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-zinc-950">
              {isScanning ? '正在扫描音乐文件夹' : scanError ? '扫描失败' : '扫描完成'}
            </h3>
            {scanProgress?.folderPath ? (
              <p className="truncate text-xs text-zinc-500 sm:max-w-[46rem]">{scanProgress.folderPath}</p>
            ) : null}
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-[#2f8f6f] transition-all"
              style={{ width: `${progressValue}%` }}
            />
          </div>

          <div className="mt-3 grid gap-2 text-xs text-zinc-500 sm:grid-cols-3 lg:grid-cols-6">
            <span>总文件数：{scanProgress?.totalFiles ?? 0}</span>
            <span>已处理：{scanProgress?.processed ?? 0}</span>
            <span>成功导入：{scanProgress?.imported ?? 0}</span>
            <span>跳过重复：{scanProgress?.skipped ?? 0}</span>
            <span>解析失败：{scanProgress?.parseFailed ?? 0}</span>
            <span>缺失/无权限：{scanProgress?.missingOrNoAccess ?? 0}</span>
          </div>

          {scanProgress?.currentPath ? (
            <p className="mt-2 truncate text-xs text-zinc-400">当前：{scanProgress.currentPath}</p>
          ) : null}
          <p className={scanError ? 'mt-2 text-xs text-[#b42334]' : 'mt-2 text-xs text-zinc-400'}>
            {scanError || scanProgress?.message}
          </p>
        </div>
      </div>
    </section>
  );
}
