import { useState, useEffect } from 'react';
import { useAppStore } from '../stores/appStore';

const STATUS_CONFIG = {
  idle: { text: '空闲', color: 'bg-slate-400' },
  recording: { text: '录音中...', color: 'bg-error' },
  recognizing: { text: '正在识别...', color: 'bg-tertiary' },
  processing: { text: '正在整理...', color: 'bg-primary' },
  complete: { text: '完成', color: 'bg-emerald-500' },
  error: { text: '处理失败', color: 'bg-error' },
};

export default function StatusBar() {
  const { status } = useAppStore();
  const [errorMessage, setErrorMessage] = useState('');
  const config = STATUS_CONFIG[status];

  // 监听错误状态，显示错误信息
  useEffect(() => {
    if (status === 'error') {
      // 从 localStorage 获取最新错误信息
      const storedError = localStorage.getItem('voice-prompt-error');
      if (storedError) {
        setErrorMessage(storedError);
        localStorage.removeItem('voice-prompt-error');
      }
    } else {
      setErrorMessage('');
    }
  }, [status]);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#faf8ff] border-t border-[#c7c4d8]/20 z-40">
      {/* Error message bar */}
      {errorMessage && (
        <div className="px-6 py-2 bg-error/10 border-b border-error/20">
          <span className="text-xs text-error font-medium">
            错误: {errorMessage}
          </span>
        </div>
      )}

      {/* Status bar */}
      <div className="h-10 flex items-center px-6">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.color} ${status === 'recording' ? 'animate-pulse' : ''}`} />
          <span className="text-xs font-label text-on-surface-variant">
            {config.text}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-4">
          {!errorMessage && (
            <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant/60">
              按住 Control 录音
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
