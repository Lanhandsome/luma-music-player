import { Album, Heart, Home, Library, ListMusic, Search } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { label: '首页', icon: Home, active: true },
  { label: '搜索', icon: Search },
  { label: '乐库', icon: Library },
  { label: '专辑', icon: Album },
  { label: '播放队列', icon: ListMusic },
  { label: '喜欢', icon: Heart },
];

export function Sidebar() {
  return (
    <aside className="hidden h-full w-64 shrink-0 border-r border-zinc-200/80 bg-white/76 px-4 py-6 backdrop-blur-xl lg:block">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#f04f5f] text-white shadow-soft">
          <ListMusic size={22} strokeWidth={2.4} />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-400">Luma</p>
          <h1 className="text-lg font-semibold text-zinc-950">Music Player</h1>
        </div>
      </div>

      <nav className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              className={clsx(
                'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition',
                item.active
                  ? 'bg-zinc-950 text-white shadow-soft'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950',
              )}
              type="button"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-8 rounded-2xl bg-zinc-100 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">MVP</p>
        <p className="mt-2 text-sm leading-6 text-zinc-600">本地 mock 曲库，面向桌面端与 Web 部署。</p>
      </div>
    </aside>
  );
}
