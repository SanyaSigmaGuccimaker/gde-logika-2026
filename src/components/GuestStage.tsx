import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, Disc3, ListChecks, MessagesSquare, Music2, Sparkles, Star, Trophy, Zap } from 'lucide-react';
import type { Round, StageState, Task } from '../types';
import { ROUNDS, getRound, getTask, taskRound } from '../data/game';
import { asset, getTransport } from '../lib/transport';
import { ConfettiBurst } from './ConfettiBurst';
import { RoundIcon } from './RoundIcon';
import { StageBackdrop } from './StageBackdrop';
import { StageImage } from './StageImage';

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

type Palette = { c1: string; c2: string; deep: string };

const BASE_PALETTE: Palette = { c1: '#743BFF', c2: '#FF4FA3', deep: '#090620' };
const BREAK_PALETTE: Palette = { c1: '#FFD43B', c2: '#FF7A59', deep: '#24104A' };
const FINAL_PALETTE: Palette = { c1: '#FFD43B', c2: '#FF8A2A', deep: '#180A3A' };

const roundPalette = (round: Round): Palette => ({
  c1: round.color,
  c2: round.color2,
  deep: round.colorDeep,
});

const roundStyle = (round: Round) =>
  ({
    '--rc': round.color,
    '--rc2': round.color2,
    '--rcd': round.colorDeep,
  }) as CSSProperties;

function roundPreviewImages(round: Round): string[] {
  const unique: string[] = [];
  for (const task of round.tasks) {
    for (const image of task.images) {
      if (!unique.includes(image)) unique.push(image);
      if (unique.length === 3) return unique;
    }
  }
  return unique;
}

function answerSizeClass(length: number): string {
  if (length <= 11) return 'answer-text--xl';
  if (length <= 20) return 'answer-text--lg';
  if (length <= 30) return 'answer-text--md';
  return 'answer-text--sm';
}

function StageHeader({ round, kind }: { round?: Round; kind: StageState['kind'] }) {
  const showRound = (kind === 'task' || kind === 'round') && round;

  return (
    <header className="stage-header">
      <div className="stage-logo">
        <span className="stage-logo__mark">?</span>
        <span className="stage-logo__text">
          ГДЕ ЛОГИКА<i>?</i>
        </span>
      </div>

      <AnimatePresence mode="wait">
        {showRound ? (
          <motion.div
            key={`round-${round.id}`}
            className="stage-pill"
            style={{ background: round.color, color: round.colorDeep }}
            initial={{ opacity: 0, y: -18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <RoundIcon name={round.icon} size={28} strokeWidth={2.8} />
            {round.kicker} · {round.title}
          </motion.div>
        ) : kind === 'break' ? (
          <motion.div
            key="pill-break"
            className="stage-pill"
            style={{ background: '#FF5CAA', color: '#2B0620' }}
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Coffee size={28} strokeWidth={2.8} />
            Перерыв
          </motion.div>
        ) : kind === 'final' ? (
          <motion.div
            key="pill-final"
            className="stage-pill"
            style={{ background: '#FFD43B', color: '#2A1200' }}
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Trophy size={28} strokeWidth={2.8} />
            Финал
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="stage-stamp">
        Смешная версия <b>2026</b>
      </div>
    </header>
  );
}

function IdleScene() {
  return (
    <div className="scene idle-scene">
      <div className="idle-orb">
        <div className="idle-orb__ring idle-orb__ring--one" />
        <div className="idle-orb__ring idle-orb__ring--two" />
        <motion.img
          src={asset('media/image2.png')}
          alt=""
          animate={{ y: [-10, 10, -10], rotate: [-3, 3, -3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
      <motion.h1
        className="idle-title"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        Экран готов к игре
      </motion.h1>
      <motion.p
        className="idle-lead"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        Ведущий выбирает задание
        <span className="idle-dots">
          <i />
          <i />
          <i />
        </span>
      </motion.p>
    </div>
  );
}

function CoverScene() {
  return (
    <div className="scene cover-scene">
      <div className="cover-copy">
        <motion.div
          className="cover-kickers"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.1 }}
        >
          <span className="cover-tag cover-tag--hot">
            <Zap size={26} strokeWidth={2.9} />
            Интерактивная игра
          </span>
          <span className="cover-tag cover-tag--ghost">для большой компании</span>
        </motion.div>

        <h1 className="cover-title">
          <motion.span
            className="cover-word cover-word--one"
            initial={{ opacity: 0, x: -80, rotate: -4 }}
            animate={{ opacity: 1, x: 0, rotate: -2 }}
            transition={{ type: 'spring', stiffness: 170, damping: 17, delay: 0.18 }}
          >
            ГДЕ
          </motion.span>
          <motion.span
            className="cover-word cover-word--two"
            initial={{ opacity: 0, x: -100, rotate: 4, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 170, damping: 16, delay: 0.3 }}
          >
            ЛОГИКА<span className="cover-qmark">?</span>
          </motion.span>
        </h1>

        <motion.p
          className="cover-lead"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          Пять туров смешных вопросов, где ответы прячутся в картинках, рекламе и каламбурах.
        </motion.p>

        <motion.div
          className="cover-rounds"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.07, delayChildren: 0.62 } },
          }}
        >
          {ROUNDS.map((round) => (
            <motion.span
              key={round.id}
              className="cover-round"
              style={{ borderColor: round.color, color: round.color }}
              variants={{
                hidden: { opacity: 0, y: 18, scale: 0.92 },
                show: { opacity: 1, y: 0, scale: 1 },
              }}
            >
              <RoundIcon name={round.icon} size={24} strokeWidth={2.8} />
              {round.title}
            </motion.span>
          ))}
        </motion.div>

        <motion.div
          className="cover-now"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <span className="cover-now__dot" />
          Игра начинается
          <span className="idle-dots">
            <i />
            <i />
            <i />
          </span>
        </motion.div>
      </div>

      <div className="cover-art" aria-hidden="true">
        <div className="cover-orbit cover-orbit--outer" />
        <div className="cover-orbit cover-orbit--inner" />
        <div className="cover-beam cover-beam--pink" />
        <div className="cover-beam cover-beam--yellow" />

        <motion.div
          className="cover-qmark"
          initial={{ opacity: 0, scale: 0.6, rotate: 12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: [-12, 12, -12] }}
          transition={{
            opacity: { duration: 0.4, delay: 0.25 },
            scale: { type: 'spring', stiffness: 160, damping: 14, delay: 0.25 },
            y: { duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
          }}
        >
          <img src={asset('media/image2.png')} alt="" draggable={false} />
        </motion.div>

        <motion.div
          className="cover-trophy"
          initial={{ opacity: 0, scale: 0.5, rotate: 20 }}
          animate={{ opacity: 1, scale: 1, rotate: 10, y: [0, -10, 0] }}
          transition={{
            opacity: { duration: 0.3, delay: 0.65 },
            scale: { type: 'spring', stiffness: 220, damping: 13, delay: 0.65 },
            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }}
        >
          <img src={asset('media/image104.png')} alt="" draggable={false} />
        </motion.div>

        <motion.div
          className="cover-badge"
          initial={{ opacity: 0, scale: 0.4, rotate: -18 }}
          animate={{ opacity: 1, scale: 1, rotate: -7 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.82 }}
        >
          <b>5</b>
          <span>туров</span>
          <i>41 задание</i>
        </motion.div>

        <Sparkles className="cover-spark cover-spark--one" />
        <Star className="cover-spark cover-spark--two" strokeWidth={2.6} />
        <Zap className="cover-spark cover-spark--three" strokeWidth={2.6} />
      </div>
    </div>
  );
}

function RoundScene({ round }: { round: Round }) {
  const previews = roundPreviewImages(round);

  return (
    <div className="scene round-scene" style={roundStyle(round)}>
      <div className="round-copy">
        <motion.div
          className="round-kicker"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.08 }}
        >
          <span className="round-kicker__icon">
            <RoundIcon name={round.icon} size={34} strokeWidth={2.8} />
          </span>
          Тур {round.number} из {ROUNDS.length}
        </motion.div>

        <motion.h1
          className="round-title"
          initial={{ opacity: 0, y: 50, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 175, damping: 19, delay: 0.16 }}
        >
          {round.title}
        </motion.h1>

        <motion.p
          className="round-desc"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45 }}
        >
          {round.description}
        </motion.p>

        <motion.div
          className="round-meta"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.45 }}
        >
          <span className="round-meta__pill">
            <ListChecks size={30} strokeWidth={2.6} />
            {round.tasks.length} заданий
          </span>
          <span className="round-meta__pill">
            <Music2 size={30} strokeWidth={2.6} />
            «{round.musicTitle}»
          </span>
        </motion.div>
      </div>

      <div className="round-art" aria-hidden="true">
        <div className="round-bignum">0{round.number}</div>
        <div className="round-orbit" />

        {previews.map((image, index) => (
          <motion.div
            key={`${image}-${index}`}
            className={`fan-card fan-card--${index}`}
            initial={{ opacity: 0, y: 110, rotate: 0, scale: 0.7 }}
            animate={{
              opacity: 1,
              y: index === 1 ? -26 : 42,
              rotate: index === 0 ? -11 : index === 2 ? 11 : 0,
              scale: 1,
            }}
            transition={{ type: 'spring', stiffness: 175, damping: 18, delay: 0.22 + index * 0.1 }}
          >
            <img src={asset(image)} alt="" draggable={false} />
          </motion.div>
        ))}

        <motion.div
          className="fan-badge"
          initial={{ opacity: 0, scale: 0.3, rotate: -40 }}
          animate={{ opacity: 1, scale: 1, rotate: -8 }}
          transition={{ type: 'spring', stiffness: 250, damping: 13, delay: 0.62 }}
        >
          <RoundIcon name={round.icon} size={62} strokeWidth={2.7} />
          <span>Тур {round.number}</span>
        </motion.div>
      </div>
    </div>
  );
}

function TaskScene({
  task,
  round,
  revealed,
  revealFireKey,
}: {
  task: Task;
  round: Round;
  revealed: boolean;
  revealFireKey: number | null;
}) {
  const promptClass =
    task.prompt.length > 54 ? 'task-prompt--xlong' : task.prompt.length > 36 ? 'task-prompt--long' : '';

  return (
    <div className="scene task-scene" style={roundStyle(round)}>
      <div className="task-head">
        <motion.div
          className="task-kicker"
          initial={{ opacity: 0, y: -22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 230, damping: 20, delay: 0.05 }}
        >
          <span className="task-kicker__num">
            Задание {task.number} <i>/ {round.tasks.length}</i>
          </span>
          <span className="task-dots" aria-hidden="true">
            {round.tasks.map((item, index) => (
              <i
                key={item.id}
                className={
                  index + 1 === task.number ? 'is-current' : index + 1 < task.number ? 'is-done' : ''
                }
              />
            ))}
          </span>
        </motion.div>

        <motion.h1
          className={`task-prompt ${promptClass}`}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 185, damping: 20, delay: 0.1 }}
        >
          {task.prompt}
        </motion.h1>
      </div>

      <motion.div
        className={`images-stage images-stage--${task.layout}${revealed ? ' is-revealed' : ''}`}
        animate={{ scale: revealed ? 0.82 : 1, y: revealed ? -16 : 0 }}
        transition={{ type: 'spring', stiffness: 170, damping: 23 }}
      >
        <StageImage task={task} revealKey={task.id} />
      </motion.div>

      <AnimatePresence>
        {revealed ? (
          <motion.div
            className="answer-banner"
            key="answer-banner"
            initial={{ y: 280, opacity: 0, scale: 0.86 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 240, opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 225, damping: 21 }}
          >
            <div className="answer-banner__shine" aria-hidden="true" />
            <div className="answer-label">
              <Sparkles size={28} strokeWidth={2.9} />
              Ответ
            </div>
            <div className={`answer-text ${answerSizeClass(task.answer.length)}`}>{task.answer}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfettiBurst fireKey={revealFireKey} colors={[round.color, round.color2, '#ffffff']} />
    </div>
  );
}

function BreakScene({ nonce }: { nonce: number }) {
  return (
    <div className="scene break-scene">
      <div className="break-copy">
        <motion.div
          className="cover-tag cover-tag--hot break-tag"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Coffee size={26} strokeWidth={2.9} />
          Антракт
        </motion.div>
        <motion.h1
          className="break-title"
          initial={{ opacity: 0, scale: 0.82, rotate: -3 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.08 }}
        >
          ПЕРЕРЫВ<span>!!!</span>
        </motion.h1>
        <motion.p
          className="break-lead"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          Буфет открыт, ноги размяли, улыбки включили.
        </motion.p>
        <motion.div
          className="break-chips"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.36 } } }}
        >
          {[
            { icon: Coffee, label: 'Покушаем' },
            { icon: MessagesSquare, label: 'Пообщаемся' },
            { icon: Disc3, label: 'Поденсим' },
          ].map(({ icon: Icon, label }, index) => (
            <motion.span
              key={label}
              className={`break-chip break-chip--${index}`}
              variants={{
                hidden: { opacity: 0, y: 24, scale: 0.9 },
                show: { opacity: 1, y: 0, scale: 1 },
              }}
            >
              <Icon size={34} strokeWidth={2.7} />
              {label}
            </motion.span>
          ))}
        </motion.div>
      </div>

      <div className="break-art" aria-hidden="true">
        <div className="break-orbit" />
        <motion.div
          className="break-photo"
          initial={{ opacity: 0, scale: 0.6, rotate: 14 }}
          animate={{ opacity: 1, scale: 1, rotate: [-3, 3, -3] }}
          transition={{
            opacity: { duration: 0.3 },
            scale: { type: 'spring', stiffness: 180, damping: 14 },
            rotate: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <img src={asset('media/image68.jpg')} alt="" draggable={false} />
        </motion.div>
        <motion.div
          className="break-note"
          initial={{ opacity: 0, scale: 0.5, rotate: -14 }}
          animate={{ opacity: 1, scale: 1, rotate: 7 }}
          transition={{ type: 'spring', stiffness: 220, damping: 13, delay: 0.35 }}
        >
          <Music2 size={34} strokeWidth={2.8} />
          Танцпол работает
        </motion.div>
        <Sparkles className="break-spark break-spark--one" />
        <Star className="break-spark break-spark--two" strokeWidth={2.6} />
      </div>

      <ConfettiBurst fireKey={nonce + 5000} colors={['#FFD43B', '#FF7A59', '#FF5CAA', '#ffffff']} />
    </div>
  );
}

function FinalScene({ nonce }: { nonce: number }) {
  return (
    <div className="scene final-scene">
      <ConfettiBurst
        fireKey={nonce + 9000}
        colors={['#FFD43B', '#FF8A2A', '#FF5CAA', '#3EE6FF', '#B8FF57']}
        intensity="grand"
      />
      <motion.div
        className="final-kicker"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
      >
        Барабанная дробь
        <span className="idle-dots">
          <i />
          <i />
          <i />
        </span>
      </motion.div>
      <motion.h1
        className="final-title"
        initial={{ opacity: 0, scale: 0.84, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18, delay: 0.14 }}
      >
        И первое место занимает<span>…</span>
      </motion.h1>

      <motion.div
        className="final-trophy"
        initial={{ opacity: 0, scale: 0.45, y: 80, rotate: -14 }}
        animate={{ opacity: 1, scale: 1, y: [-8, 10, -8], rotate: [-2, 2, -2] }}
        transition={{
          opacity: { duration: 0.35, delay: 0.28 },
          scale: { type: 'spring', stiffness: 190, damping: 13, delay: 0.28 },
          y: { duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
          rotate: { duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
        }}
      >
        <div className="final-trophy__glow" />
        <img src={asset('media/image104.png')} alt="" draggable={false} />
      </motion.div>

      <motion.p
        className="final-lead"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.56, type: 'spring', stiffness: 200, damping: 20 }}
      >
        Победители, ваш выход!
      </motion.p>
    </div>
  );
}

export function StageCanvas({ state }: { state: StageState }) {
  const task = state.kind === 'task' ? getTask(state.taskId) : undefined;
  const round =
    state.kind === 'round' || state.kind === 'task'
      ? getRound(state.roundId) ?? (task ? taskRound(task.id) : undefined)
      : undefined;

  let sceneKey = `${state.kind}-${state.nonce}`;
  let palette = BASE_PALETTE;
  let scene: ReactNode;

  if (state.kind === 'task' && task && round) {
    sceneKey = `task-${task.id}-${state.nonce}`;
    palette = roundPalette(round);
    const revealed = Boolean(state.revealed);
    scene = (
      <TaskScene
        task={task}
        round={round}
        revealed={revealed}
        revealFireKey={revealed ? (state.revealNonce ?? state.nonce) + 1000 : null}
      />
    );
  } else if (state.kind === 'round' && round) {
    sceneKey = `round-${round.id}-${state.nonce}`;
    palette = roundPalette(round);
    scene = <RoundScene round={round} />;
  } else if (state.kind === 'cover') {
    sceneKey = `cover-${state.nonce}`;
    scene = <CoverScene />;
  } else if (state.kind === 'break') {
    sceneKey = `break-${state.nonce}`;
    palette = BREAK_PALETTE;
    scene = <BreakScene nonce={state.nonce} />;
  } else if (state.kind === 'final') {
    sceneKey = `final-${state.nonce}`;
    palette = FINAL_PALETTE;
    scene = <FinalScene nonce={state.nonce} />;
  } else {
    sceneKey = `idle-${state.nonce}`;
    scene = <IdleScene />;
  }

  return (
    <div className={`stage stage--${state.kind}`} style={round ? roundStyle(round) : undefined}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={sceneKey}
          className="scene-layer"
          initial={{ opacity: 0, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
        >
          <StageBackdrop palette={palette} />
          <div className="fx-rays" aria-hidden="true" />
          {scene}
        </motion.div>
      </AnimatePresence>
      <StageHeader round={round} kind={state.kind} />
    </div>
  );
}

export function GuestScreen() {
  const [state, setState] = useState<StageState>({ kind: 'idle', nonce: 0 });
  const [scale, setScale] = useState(() =>
    Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT),
  );

  useEffect(() => {
    const transport = getTransport();
    const unsubscribe = transport.subscribe((message) => {
      if (message.type === 'state') setState(message.state);
    });
    transport.send({ type: 'hello' });
    const heartbeat = window.setInterval(() => transport.send({ type: 'pong' }), 850);
    return () => {
      unsubscribe();
      window.clearInterval(heartbeat);
    };
  }, []);

  useEffect(() => {
    const update = () =>
      setScale(Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    document.title = 'Где логика? — Гостевой экран';
  }, []);

  return (
    <div className="stage-viewport">
      <div
        className="stage-fit"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <StageCanvas state={state} />
      </div>
    </div>
  );
}
