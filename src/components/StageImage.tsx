import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { Task } from '../types';
import { asset } from '../lib/transport';

type StageImageProps = {
  task: Task;
  revealKey: string;
};

const cardMotion = (index: number) => ({
  initial: { opacity: 0, y: 70, scale: 0.86, rotate: index % 2 === 0 ? -5 : 5 },
  animate: { opacity: 1, y: 0, scale: 1, rotate: index % 2 === 0 ? -1.4 : 1.4 },
  transition: {
    type: 'spring' as const,
    stiffness: 210,
    damping: 20,
    delay: 0.12 + index * 0.11,
  },
});

function PictureCard({ src, index, wide = false }: { src: string; index: number; wide?: boolean }) {
  return (
    <motion.div
      className={`pic-card${wide ? ' pic-card--wide' : ''}`}
      {...cardMotion(index)}
      style={{ zIndex: 2 }}
    >
      <img src={asset(src)} alt="" draggable={false} />
    </motion.div>
  );
}

function PlusSign({ index }: { index: number }) {
  return (
    <motion.div
      className="formula-plus"
      initial={{ opacity: 0, scale: 0.3, rotate: -40 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.25 + index * 0.1 }}
      aria-hidden="true"
    >
      <span />
      <span />
    </motion.div>
  );
}

function ResultBadge() {
  return (
    <motion.div
      className="formula-result"
      initial={{ opacity: 0, scale: 0.2, rotate: 25 }}
      animate={{ opacity: 1, scale: 1, rotate: 8 }}
      transition={{ type: 'spring', stiffness: 230, damping: 12, delay: 0.55 }}
      aria-hidden="true"
    >
      <span>?</span>
    </motion.div>
  );
}

export function StageImage({ task, revealKey }: StageImageProps) {
  const images = task.images;

  if (task.layout === 'solo') {
    const style: CSSProperties = { zIndex: 2 };
    return (
      <div className="solo-stack" key={revealKey}>
        <motion.div
          className="solo-card"
          style={style}
          initial={{ opacity: 0, y: 60, scale: 0.9, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: -0.4 }}
          transition={{ type: 'spring', stiffness: 190, damping: 21, delay: 0.08 }}
        >
          <img src={asset(images[0])} alt="" draggable={false} />
        </motion.div>
      </div>
    );
  }

  if (task.layout === 'formula2' || task.layout === 'formula3') {
    return (
      <div className={`image-row image-row--${task.layout}`} key={revealKey}>
        {images.map((image, index) => (
          <div className="formula-part" key={`${image}-${index}`}>
            <PictureCard src={image} index={index} />
            {index < images.length - 1 ? <PlusSign index={index} /> : null}
          </div>
        ))}
        <ResultBadge />
      </div>
    );
  }

  return (
    <div className={`image-row image-row--${task.layout}`} key={revealKey}>
      {images.map((image, index) => (
        <PictureCard key={`${image}-${index}`} src={image} index={index} wide={task.layout === 'duo'} />
      ))}
    </div>
  );
}
