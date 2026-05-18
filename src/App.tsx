import { useEffect, useRef } from 'react';
import { useAppStore } from './stores/appStore';
import { callLLM } from './services/llmService';
import ControlBar from './components/ControlBar';
import SplitPane from './components/SplitPane';
import LeftPanel from './components/LeftPanel';
import StatusBar from './components/StatusBar';
import HistoryPanel from './components/HistoryPanel';
import SettingsPanel from './components/SettingsPanel';

export default function App() {
  const {
    status,
    setStatus,
    rawText,
    setOptimizedPrompt,
    apiConfig,
    templates,
    activeTemplateId,
    addToHistory,
  } = useAppStore();

  const lastRawText = useRef<string>('');

  // Process raw text when recognition is complete (status changes to 'recognizing')
  useEffect(() => {
    // Only trigger when status becomes 'recognizing' and we have new text
    if (status === 'recognizing' && rawText.trim() && rawText !== lastRawText.current) {
      lastRawText.current = rawText;

      const processText = async () => {
        setStatus('processing');

        try {
          const template = templates.find(t => t.id === activeTemplateId) || templates[0];
          const result = await callLLM(rawText, template.content, apiConfig);
          setOptimizedPrompt(result);
          setStatus('complete');

          // Save to history
          addToHistory({
            rawText,
            optimizedPrompt: result,
            templateId: activeTemplateId,
          });
        } catch (error) {
          console.error('Processing error:', error);
          // 保存错误信息到 localStorage，供 StatusBar 显示
          const errorMsg = error instanceof Error ? error.message : '未知错误';
          localStorage.setItem('voice-prompt-error', errorMsg);
          setStatus('error');
        }
      };

      processText();
    }
  }, [status, rawText, apiConfig, templates, activeTemplateId, addToHistory, setStatus, setOptimizedPrompt]);

  const optimizedPrompt = useAppStore((state) => state.optimizedPrompt);

  const handleCopyPrompt = () => {
    if (optimizedPrompt) {
      navigator.clipboard.writeText(optimizedPrompt);
    }
  };

  const handleReset = () => {
    useAppStore.getState().setRawText('');
    useAppStore.getState().setOptimizedPrompt('');
    useAppStore.getState().setStatus('idle');
    lastRawText.current = '';
  };

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      {/* Control Bar */}
      <ControlBar />

      {/* Main Content */}
      <main className="flex-1 pt-4 pb-10 overflow-hidden relative">
        <SplitPane
          left={<LeftPanel />}
          right={
            <div className="h-full flex flex-col bg-surface-container-low">
              {/* Header */}
              <div className="flex justify-between items-start mb-6 px-10 pt-10">
                <div>
                  <span className="text-[0.75rem] font-bold uppercase tracking-widest text-secondary mb-2 block">
                    AI Synthesis
                  </span>
                  <h2 className="text-3xl font-bold tracking-tight text-on-surface">AI 优化后的 Prompt</h2>
                </div>
                <div className="flex gap-2">
                  {optimizedPrompt && (
                    <>
                      <button
                        onClick={handleCopyPrompt}
                        className="bg-surface-container-lowest text-on-surface border border-outline-variant/30 px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-surface-container-high transition-colors shadow-sm active:scale-95"
                      >
                        <span className="material-symbols-outlined text-base">content_copy</span>
                        复制 Prompt
                      </button>
                      <button
                        onClick={handleReset}
                        className="bg-surface-container-lowest text-on-surface border border-outline-variant/30 px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-surface-container-high transition-colors shadow-sm active:scale-95"
                      >
                        <span className="material-symbols-outlined text-base">refresh</span>
                        新建
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Editor */}
              <div className="flex-1 px-10 pb-24 overflow-hidden">
                <textarea
                  value={optimizedPrompt}
                  onChange={(e) => setOptimizedPrompt(e.target.value)}
                  placeholder="优化后的 Prompt 将显示在这里..."
                  className="
                    w-full h-full resize-none rounded-xl p-6 font-mono text-sm leading-relaxed
                    bg-surface-container-lowest border-0 ring-1 ring-outline-variant/20
                    focus:ring-2 focus:ring-primary/30 transition-all
                    placeholder:text-on-surface-variant/40
                  "
                />
              </div>
            </div>
          }
        />
      </main>

      {/* Status Bar */}
      <StatusBar />

      {/* Panels */}
      <HistoryPanel />
      <SettingsPanel />
    </div>
  );
}
