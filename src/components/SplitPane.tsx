import { useCallback, useRef, useState } from 'react';
import { useAppStore } from '../stores/appStore';

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
}

export default function SplitPane({ left, right }: SplitPaneProps) {
  const { splitRatio, setSplitRatio } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const newRatio = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitRatio(newRatio);
  }, [isDragging, setSplitRatio]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Attach global listeners when dragging
  useState(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  });

  return (
    <div ref={containerRef} className="flex h-full w-full relative select-none">
      {/* Left Panel */}
      <div
        className="h-full overflow-hidden"
        style={{ width: `${splitRatio}%` }}
      >
        {left}
      </div>

      {/* Divider */}
      <div
        className={`
          absolute top-0 bottom-0 w-3 cursor-col-resize z-10
          flex items-center justify-center
          transition-colors duration-150
          ${isDragging ? 'bg-primary/10' : 'hover:bg-primary/5'}
        `}
        style={{ left: `calc(${splitRatio}% - 6px)` }}
        onMouseDown={handleMouseDown}
      >
        <div className="w-1 h-12 rounded-full bg-[#c7c4d8]/30 hover:bg-primary/30 transition-colors" />
      </div>

      {/* Right Panel */}
      <div
        className="h-full overflow-hidden"
        style={{ width: `${100 - splitRatio}%` }}
      >
        {right}
      </div>
    </div>
  );
}
