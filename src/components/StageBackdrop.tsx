import type { CSSProperties } from 'react';
import { Circle, Sparkles, Star, Zap } from 'lucide-react';

type Palette = {
  c1: string;
  c2: string;
  deep: string;
};

type BackdropStyle = CSSProperties & {
  '--c1': string;
  '--c2': string;
  '--deep': string;
};

const SHAPES = [
  { Icon: Star, className: 'shape--1' },
  { Icon: Sparkles, className: 'shape--2' },
  { Icon: Zap, className: 'shape--3' },
  { Icon: Circle, className: 'shape--4' },
  { Icon: Sparkles, className: 'shape--5' },
  { Icon: Star, className: 'shape--6' },
];

export function StageBackdrop({ palette, calm = false }: { palette: Palette; calm?: boolean }) {
  const style: BackdropStyle = {
    '--c1': palette.c1,
    '--c2': palette.c2,
    '--deep': palette.deep,
  };

  return (
    <div className={`backdrop${calm ? ' backdrop--calm' : ''}`} style={style} aria-hidden="true">
      <div className="backdrop__base" />
      <div className="backdrop__sunburst" />
      <div className="backdrop__blob backdrop__blob--a" />
      <div className="backdrop__blob backdrop__blob--b" />
      <div className="backdrop__blob backdrop__blob--c" />
      <div className="backdrop__grid" />
      <div className="backdrop__beam backdrop__beam--a" />
      <div className="backdrop__beam backdrop__beam--b" />
      <div className="backdrop__shapes">
        {SHAPES.map(({ Icon, className }, index) => (
          <Icon key={index} className={`backdrop__shape ${className}`} strokeWidth={2.4} />
        ))}
      </div>
      <div className="backdrop__vignette" />
    </div>
  );
}
