
interface EditorPanelProps {
  title: string;
  subtitle: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isLeft?: boolean;
}

export default function EditorPanel({
  title,
  subtitle,
  value,
  onChange,
  placeholder = '在此输入...',
  isLeft = false,
}: EditorPanelProps) {
  return (
    <div className={`h-full flex flex-col ${isLeft ? 'bg-surface-bright' : 'bg-surface-container-low'}`}>
      {/* Header */}
      <div className="mb-6 px-10 pt-10">
        <span className={`text-[0.75rem] font-bold uppercase tracking-widest mb-2 block ${
          isLeft ? 'text-primary' : 'text-secondary'
        }`}>
          {subtitle}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">{title}</h1>
      </div>

      {/* Editor */}
      <div className="flex-1 px-10 pb-24 overflow-hidden">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`
            w-full h-full resize-none rounded-xl p-6 font-mono text-sm leading-relaxed
            bg-surface-container-lowest border-0 ring-1 ring-outline-variant/20
            focus:ring-2 focus:ring-primary/30 transition-all
            placeholder:text-on-surface-variant/40
          `}
        />
      </div>
    </div>
  );
}
