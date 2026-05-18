import { useState, useMemo } from 'react';
import { useAppStore } from '../stores/appStore';

export default function HistoryPanel() {
  const { history, historyPanelOpen, setHistoryPanelOpen, loadFromHistory, deleteFromHistory } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = useMemo(() => {
    if (!searchQuery) return history;
    const query = searchQuery.toLowerCase();
    return history.filter(
      (item) =>
        item.rawText.toLowerCase().includes(query) ||
        item.optimizedPrompt.toLowerCase().includes(query)
    );
  }, [history, searchQuery]);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    if (diff < 172800000) return '昨天';
    return date.toLocaleDateString('zh-CN');
  };

  if (!historyPanelOpen) return null;

  return (
    <div className="absolute top-16 right-4 w-96 max-h-[60vh] bg-surface-container-lowest rounded-xl shadow-xl shadow-on-surface/10 overflow-hidden z-50 border border-outline-variant/10">
      {/* Header */}
      <div className="p-4 border-b border-outline-variant/10">
        <h3 className="font-headline font-bold text-on-surface mb-3">历史记录</h3>
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 text-sm">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索历史..."
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-0 rounded-lg text-sm placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* List */}
      <div className="max-h-[40vh] overflow-y-auto custom-scrollbar">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant/60 text-sm">
            {searchQuery ? '没有找到匹配的历史' : '暂无历史记录'}
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div
              key={item.id}
              className="group p-4 border-b border-outline-variant/5 hover:bg-surface-container-low transition-colors cursor-pointer"
              onClick={() => {
                loadFromHistory(item.id);
                setHistoryPanelOpen(false);
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-label text-on-surface-variant/60">
                  {formatTime(item.createdAt)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFromHistory(item.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-error/10 text-error transition-all"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
              <p className="text-sm text-on-surface line-clamp-2 font-mono">
                {item.optimizedPrompt.slice(0, 100)}...
              </p>
            </div>
          ))
        )}
      </div>

      {/* Close button */}
      <button
        onClick={() => setHistoryPanelOpen(false)}
        className="absolute top-2 right-2 p-1 rounded-full hover:bg-surface-container-low transition-colors"
      >
        <span className="material-symbols-outlined text-on-surface-variant text-sm">close</span>
      </button>
    </div>
  );
}
