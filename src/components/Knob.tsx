import React, { useState, useRef, useCallback } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Knob: React.FC<KnobProps> = ({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  color = 'text-[#66ccff]',
  size = 'sm',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const startValue = useRef(0);

  const sizes = {
    sm: { knob: 'w-8 h-8', text: 'text-[8px]' },
    md: { knob: 'w-10 h-10', text: 'text-[9px]' },
    lg: { knob: 'w-12 h-12', text: 'text-[10px]' },
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startY.current = e.clientY;
    startValue.current = value;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = (startY.current - moveEvent.clientY) / 100;
      const range = max - min;
      const newValue = Math.max(min, Math.min(max, startValue.current + delta * range));
      onChange(Math.round(newValue / step) * step);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [value, min, max, step, onChange]);

  // Calculate rotation based on value (270 degree range)
  const normalizedValue = (value - min) / (max - min);
  const rotation = -135 + normalizedValue * 270;

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`
          ${sizes[size].knob} rounded-full bg-gradient-to-b from-[#333] to-[#1a1a1a] 
          border border-[#444] shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),0_1px_0_rgba(255,255,255,0.1)]
          cursor-pointer relative select-none
          ${isDragging ? 'ring-2 ring-[#ff4400]/50' : 'hover:border-[#555]'}
        `}
        onMouseDown={handleMouseDown}
      >
        {/* Indicator line */}
        <div
          className="absolute w-0.5 h-3 bg-current rounded-full left-1/2 top-1 -ml-[1px]"
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: 'center 14px',
          }}
        />
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[#222] border border-[#444]" />
        </div>
      </div>
      <span className={`${sizes[size].text} ${color} font-mono uppercase tracking-wide`}>
        {label}
      </span>
    </div>
  );
};
