import { useAppStore } from '../stores/appStore';

export default function ControlBar() {
  const { setHistoryPanelOpen, setSettingsPanelOpen, historyPanelOpen, settingsPanelOpen } = useAppStore();

  return (
    <header className="bg-[#faf8ff] flex justify-between items-center w-full px-6 py-3 border-b border-[#c7c4d8]/20 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <span className="text-xl font-bold text-[#131b2e] font-headline tracking-tight">VoicePrompt</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Settings */}
        <button
          onClick={() => setSettingsPanelOpen(!settingsPanelOpen)}
          className={`p-2 rounded-full transition-colors active:scale-95 duration-200 ${
            settingsPanelOpen
              ? 'bg-[#4d44e3]/10 text-[#3525cd]'
              : 'text-[#464555] hover:bg-[#4d44e3]/5'
          }`}
          title="设置"
        >
          <span className="material-symbols-outlined">settings</span>
        </button>

        {/* History */}
        <button
          onClick={() => setHistoryPanelOpen(!historyPanelOpen)}
          className={`p-2 rounded-full transition-colors active:scale-95 duration-200 ${
            historyPanelOpen
              ? 'bg-[#4d44e3]/10 text-[#3525cd]'
              : 'text-[#464555] hover:bg-[#4d44e3]/5'
          }`}
          title="历史记录"
        >
          <span className="material-symbols-outlined">history</span>
        </button>
      </div>
    </header>
  );
}
