import { useAppStore } from '../stores/appStore';
import RecordButton from './RecordButton';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

export default function LeftPanel() {
  const { rawText, setRawText } = useAppStore();
  const { isRecording, isSupported, startRecording, stopRecording } = useSpeechRecognition();

  return (
    <div className="h-full flex flex-col bg-surface-bright relative">
      {/* Header */}
      <div className="mb-6 px-10 pt-10">
        <span className="text-[0.75rem] font-bold uppercase tracking-widest text-primary mb-2 block">
          Source Audio
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">原始语音转录</h1>
      </div>

      {/* Browser Support Warning */}
      {!isSupported() && (
        <div className="mx-10 mb-4 p-4 rounded-lg bg-tertiary-container text-on-tertiary-container text-sm">
          <p className="font-medium mb-1">⚠️ 浏览器不支持语音识别</p>
          <p className="opacity-80">请使用 Chrome、Edge 或其他支持 Web Speech API 的浏览器。</p>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 px-10 pb-32 overflow-hidden">
        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={isSupported() ? "按住 Control 键录音，或点击下方麦克风按钮..." : "请手动输入文本..."}
          className="
            w-full h-full resize-none rounded-xl p-6 font-mono text-sm leading-relaxed
            bg-surface-container-lowest border-0 ring-1 ring-outline-variant/20
            focus:ring-2 focus:ring-primary/30 transition-all
            placeholder:text-on-surface-variant/40
          "
        />
      </div>

      {/* Microphone Button - Bottom Center */}
      {isSupported() && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
          <RecordButton
            isRecording={isRecording}
            onStart={startRecording}
            onStop={stopRecording}
          />
        </div>
      )}
    </div>
  );
}
