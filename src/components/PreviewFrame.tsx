import { useLayoutEffect, useRef, useState } from 'react';
import type { StageState } from '../types';
import { STAGE_HEIGHT, STAGE_WIDTH, StageCanvas } from './GuestStage';

export function PreviewFrame({
  state,
  className = '',
}: {
  state: StageState;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = (width: number) => {
      if (width > 0) setScale(width / STAGE_WIDTH);
    };
    update(frame.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className={`preview-frame ${className}`} aria-label="Предпросмотр гостевого экрана">
      <div
        className="preview-frame__inner"
        style={{ width: Math.round(STAGE_WIDTH * scale), height: Math.round(STAGE_HEIGHT * scale) }}
      >
        <div className="preview-frame__stage" style={{ transform: `scale(${scale})` }}>
          <StageCanvas state={state} />
        </div>
      </div>
    </div>
  );
}
