interface RecordButtonProps {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
}

export default function RecordButton({ isRecording, onStart, onStop }: RecordButtonProps) {
  const handleClick = () => {
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        {/* Pulse Rings - Only show when recording */}
        {isRecording && (
          <>
            <div className="absolute w-24 h-24 rounded-full border-2 border-primary opacity-30 animate-ping" />
            <div className="absolute w-32 h-32 rounded-full border-2 border-primary opacity-20 animate-ping" style={{ animationDelay: '0.5s' }} />
          </>
        )}

        {/* Main Button */}
        <button
          onClick={handleClick}
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center transition-all
            shadow-[0_10px_40px_rgba(0,0,0,0.1)] hover:scale-105 active:scale-90 z-10
            ${isRecording
              ? 'bg-error text-white'
              : 'bg-white text-primary hover:bg-primary hover:text-white'
            }
          `}
          title={isRecording ? '停止录音' : '开始录音'}
        >
          <span
            className="material-symbols-outlined text-4xl"
            style={{ fontVariationSettings: isRecording ? "'FILL' 1" : "'FILL' 0" }}
          >
            {isRecording ? 'stop' : 'mic'}
          </span>
        </button>
      </div>

      {/* Status Text */}
      <span className={`
        mt-4 text-[10px] font-bold uppercase tracking-[0.2em]
        ${isRecording ? 'text-primary' : 'text-slate-400'}
      `}>
        {isRecording ? 'Recording Session Active' : '按住 Control 录音'}
      </span>
    </div>
  );
}
