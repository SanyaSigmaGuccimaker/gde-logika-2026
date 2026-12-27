import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ChevronDown,
  Clapperboard,
  Coffee,
  ExternalLink,
  Eye,
  EyeOff,
  Home,
  KeyRound,
  ListVideo,
  LockKeyhole,
  Maximize2,
  MonitorPlay,
  MonitorUp,
  Music2,
  Radio,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Round, StageState, Selection, Task } from '../types';
import { ROUNDS, TOTAL_TASKS, getRound, getTask } from '../data/game';
import {
  activeRoundId,
  asset,
  getTransport,
  outputMatchesSelection,
  selectionKey,
  selectionToState,
} from '../lib/transport';
import { PreviewFrame } from './PreviewFrame';
import { RoundIcon } from './RoundIcon';
import { useRoundMusic } from '../hooks/useRoundMusic';

const STORAGE_KEY = 'gde-logika-host-v1';

type SavedHost = {
  selection: Selection;
  output: StageState;
  volume: number;
  muted: boolean;
};

const NAV_ITEMS: Selection[] = [
  { kind: 'cover' },
  ...ROUNDS.flatMap((round): Selection[] => [
    { kind: 'round', roundId: round.id },
    ...round.tasks.map((task): Selection => ({ kind: 'task', roundId: round.id, taskId: task.id })),
  ]),
  { kind: 'break' },
  { kind: 'final' },
];

function isSelection(value: unknown): value is Selection {
  if (!value || typeof value !== 'object') return false;
  const kind = (value as { kind?: unknown }).kind;
  return kind === 'cover' || kind === 'round' || kind === 'task' || kind === 'break' || kind === 'final';
}

function loadSaved(): SavedHost | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedHost>;
    if (!isSelection(parsed.selection) || !parsed.output || typeof parsed.output.kind !== 'string') {
      return null;
    }
    return {
      selection: parsed.selection,
      output: { ...parsed.output, nonce: Number(parsed.output.nonce) || 0 },
      volume: typeof parsed.volume === 'number' ? parsed.volume : 45,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return null;
  }
}

type OutputDescription = { eyebrow: string; title: string };

function describeOutput(state: StageState): OutputDescription {
  if (state.kind === 'task') {
    const round = getRound(state.roundId);
    const task = getTask(state.taskId);
    return {
      eyebrow: round ? `${round.kicker} · ${round.title}` : 'Задание',
      title: task ? `Задание ${task.number}${state.revealed ? ' · ответ открыт' : ''}` : 'Задание',
    };
  }
  if (state.kind === 'round') {
    const round = getRound(state.roundId);
    return {
      eyebrow: round ? round.kicker : 'Тур',
      title: round ? `Заставка «${round.title}»` : 'Заставка тура',
    };
  }
  if (state.kind === 'cover') return { eyebrow: 'Старт шоу', title: 'Титульный экран' };
  if (state.kind === 'break') return { eyebrow: 'Пауза', title: 'Перерыв' };
  if (state.kind === 'final') return { eyebrow: 'Финал', title: 'Награждение' };
  return { eyebrow: 'Гостевой экран', title: 'Ожидание ведущего' };
}

function previewHeading(selection: Selection): string {
  if (selection.kind === 'task') {
    const round = getRound(selection.roundId);
    const task = getTask(selection.taskId);
    return `Задание ${task?.number ?? ''} · ${round?.title ?? ''}`;
  }
  if (selection.kind === 'round') return `Заставка тура · ${getRound(selection.roundId)?.title ?? ''}`;
  if (selection.kind === 'cover') return 'Титульный экран';
  if (selection.kind === 'break') return 'Перерыв';
  return 'Финал';
}

function SpecialRow({
  active,
  onAir,
  icon,
  label,
  caption,
  onSelect,
  onShowNow,
}: {
  active: boolean;
  onAir: boolean;
  icon: ReactNode;
  label: string;
  caption: string;
  onSelect: () => void;
  onShowNow: () => void;
}) {
  return (
    <button
      type="button"
      className={`special-row${active ? ' is-selected' : ''}`}
      onClick={onSelect}
      onDoubleClick={onShowNow}
      title="Двойной клик — сразу вывести на экран"
    >
      <span className="special-row__icon">{icon}</span>
      <span className="special-row__text">
        <b>{label}</b>
        <i>{caption}</i>
      </span>
      {onAir ? (
        <span className="row-badge">
          <Radio size={12} />
          В эфире
        </span>
      ) : null}
    </button>
  );
}

export function HostPanel() {
  const transport = useMemo(() => getTransport(), []);
  const saved = useMemo(() => loadSaved(), []);
  const [selection, setSelection] = useState<Selection>(saved?.selection ?? { kind: 'cover' });
  const [output, setOutput] = useState<StageState>(saved?.output ?? { kind: 'cover', nonce: 0 });
  const [openRound, setOpenRound] = useState<string>(
    saved && (saved.selection.kind === 'round' || saved.selection.kind === 'task')
      ? saved.selection.roundId
      : 'r1',
  );
  const [connected, setConnected] = useState(false);
  const [guestOpen, setGuestOpen] = useState(true);
  const [muted, setMuted] = useState(saved?.muted ?? false);
  const [volume, setVolume] = useState(saved?.volume ?? 45);

  const nonceRef = useRef(output.nonce);
  const revealNonceRef = useRef(output.revealNonce ?? 0);
  const outputRef = useRef(output);
  const lastPongRef = useRef(0);
  const isElectron = transport.isElectron;

  const selectedTask: Task | undefined = selection.kind === 'task' ? getTask(selection.taskId) : undefined;
  const selectedRound: Round | undefined =
    selection.kind === 'round' || selection.kind === 'task' ? getRound(selection.roundId) : undefined;
  const onAir = outputMatchesSelection(output, selection);
  const isAnswerShown = onAir && output.kind === 'task' && Boolean(output.revealed);
  const musicRoundId = activeRoundId(output);
  const { trackTitle } = useRoundMusic(musicRoundId, muted, volume);

  const previewState = useMemo(
    () => (onAir ? output : selectionToState(selection, false, 0, 0)),
    [onAir, output, selection],
  );

  useEffect(() => {
    document.title = 'Где логика? — Панель ведущего';
  }, []);

  useEffect(() => {
    outputRef.current = output;
    transport.send({ type: 'state', state: output });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ selection, output, volume, muted }));
    } catch {
      // Storage can be unavailable in private mode; the show keeps working without it.
    }
  }, [output, selection, volume, muted, transport]);

  useEffect(() => {
    const unsubscribe = transport.subscribe((message) => {
      if (message.type === 'pong' || message.type === 'hello') {
        lastPongRef.current = Date.now();
        setConnected(true);
        if (message.type === 'hello') {
          transport.send({ type: 'state', state: outputRef.current });
        }
      }
    });
    return unsubscribe;
  }, [transport]);

  useEffect(() => {
    transport.send({ type: 'state', state: outputRef.current });
    const heartbeat = window.setInterval(() => {
      transport.send({ type: 'state', state: outputRef.current });
      if (Date.now() - lastPongRef.current > 3600) setConnected(false);
    }, 900);
    return () => window.clearInterval(heartbeat);
  }, [transport]);

  useEffect(() => {
    const bridge = window.glStage;
    if (!bridge) return undefined;
    bridge
      .getGuestOpen()
      .then(setGuestOpen)
      .catch(() => undefined);
    return bridge.onGuestOpenChange((isOpen) => {
      setGuestOpen(isOpen);
      if (!isOpen) setConnected(false);
    });
  }, []);

  const choose = (next: Selection) => {
    setSelection(next);
    if (next.kind === 'round' || next.kind === 'task') setOpenRound(next.roundId);
  };

  const pushSelection = () => {
    nonceRef.current += 1;
    setOutput(selectionToState(selection, false, nonceRef.current, revealNonceRef.current));
  };

  const showNow = (next: Selection) => {
    choose(next);
    nonceRef.current += 1;
    setOutput(selectionToState(next, false, nonceRef.current, revealNonceRef.current));
  };

  const toggleAnswer = () => {
    if (selection.kind !== 'task') return;
    if (isAnswerShown) {
      revealNonceRef.current += 1;
      setOutput({ ...output, revealed: false, revealNonce: revealNonceRef.current });
      return;
    }
    revealNonceRef.current += 1;
    if (onAir) {
      setOutput({ ...output, revealed: true, revealNonce: revealNonceRef.current });
    } else {
      nonceRef.current += 1;
      setOutput(selectionToState(selection, true, nonceRef.current, revealNonceRef.current));
    }
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      const onButton = tag === 'BUTTON' || tag === 'A';

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const currentIndex = NAV_ITEMS.findIndex(
          (item) => selectionKey(item) === selectionKey(selection),
        );
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        const next = NAV_ITEMS[(currentIndex + delta + NAV_ITEMS.length) % NAV_ITEMS.length];
        if (next) choose(next);
        if (onButton) target?.blur();
        return;
      }
      if (event.key === 'Enter' && !onButton) {
        event.preventDefault();
        pushSelection();
        return;
      }
      if (event.key === ' ' && !onButton) {
        event.preventDefault();
        toggleAnswer();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'a' || key === 'а' || key === 'ф') {
        event.preventDefault();
        toggleAnswer();
      } else if (key === 'm' || key === 'ь') {
        event.preventDefault();
        setMuted((value) => !value);
      } else if (key === 'f') {
        if (isElectron) window.glStage?.toggleGuestFullscreen();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const openGuestTab = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('screen', 'guest');
    window.open(url.toString(), 'gde-logika-guest', 'popup=yes,width=1280,height=720');
  };

  const openGuest = () => {
    if (window.glStage) window.glStage.openGuest();
    else openGuestTab();
  };

  const now = describeOutput(output);
  const connectionLabel = isElectron
    ? !guestOpen
      ? 'Гостевой экран закрыт'
      : connected
        ? 'Гостевой экран на связи'
        : 'Подключаем гостевой экран…'
    : connected
      ? 'Гостевой экран на связи'
      : 'Гостевой экран не открыт';

  const roundOnAir = (roundId: string) => {
    return (output.kind === 'round' || output.kind === 'task') && output.roundId === roundId;
  };

  const cardStyle = (round: Round) =>
    ({
      '--rc': round.color,
      '--rc2': round.color2,
      '--rcd': round.colorDeep,
    }) as CSSProperties;

  const answerCardRound = selectedRound ?? null;

  return (
    <div className="host">
      <header className="host-top">
        <div className="host-brand">
          <div className="host-brand__mark">?</div>
          <div className="host-brand__text">
            <h1>Панель ведущего</h1>
            <p>Где логика? · Смешная версия 2026</p>
          </div>
        </div>

        <div className="host-now" title="Что сейчас показано гостям">
          <span className={`host-now__icon${musicRoundId ? ' is-live' : ''}`}>
            <MonitorPlay size={20} />
          </span>
          <div>
            <span>Сейчас на экране</span>
            <b>
              {now.eyebrow} · {now.title}
            </b>
          </div>
        </div>

        <div className="host-tools">
          <span className={`conn-pill${connected && guestOpen ? ' is-online' : ''}`}>
            <i />
            {connectionLabel}
          </span>

          <div className={`music-ctl${muted ? ' is-muted' : ''}`}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMuted((value) => !value)}
              title={muted ? 'Включить музыку (M)' : 'Выключить музыку (M)'}
              aria-label={muted ? 'Включить музыку' : 'Выключить музыку'}
            >
              {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
            </button>
            <input
              className="vol"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Громкость музыки"
            />
            <span className="music-ctl__label">
              {trackTitle ? `♪ ${trackTitle}` : 'Музыка ждёт свой тур'}
            </span>
          </div>

          {isElectron ? (
            guestOpen ? (
              <button type="button" className="btn btn--top" onClick={() => window.glStage?.toggleGuestFullscreen()}>
                <Maximize2 size={17} />
                Во весь экран
              </button>
            ) : (
              <button type="button" className="btn btn--top" onClick={openGuest}>
                <ExternalLink size={17} />
                Открыть гостевой экран
              </button>
            )
          ) : (
            <button type="button" className="btn btn--top" onClick={openGuestTab}>
              <ExternalLink size={17} />
              Гостевой экран
            </button>
          )}
        </div>
      </header>

      <div className="host-body">
        <aside className="host-sidebar panel">
          <div className="sidebar-head">
            <span>Сценарий шоу</span>
            <span className="sidebar-head__count">
              {ROUNDS.length} туров · {TOTAL_TASKS} заданий
            </span>
          </div>

          <SpecialRow
            active={selection.kind === 'cover'}
            onAir={output.kind === 'cover'}
            icon={<Home size={18} />}
            label="Титульный экран"
            caption="Заставка перед стартом"
            onSelect={() => choose({ kind: 'cover' })}
            onShowNow={() => showNow({ kind: 'cover' })}
          />

          <div className="sidebar-label">Туры</div>

          <div className="round-list">
            {ROUNDS.map((round) => {
              const active = (selection.kind === 'round' || selection.kind === 'task') && selection.roundId === round.id;
              const expanded = openRound === round.id;

              return (
                <div
                  key={round.id}
                  className={`round-group${active ? ' is-active' : ''}${expanded ? ' is-open' : ''}`}
                  style={cardStyle(round)}
                >
                  <button
                    type="button"
                    className="round-card"
                    onClick={() => choose({ kind: 'round', roundId: round.id })}
                    aria-expanded={expanded}
                  >
                    <span className="round-card__num">0{round.number}</span>
                    <span className="round-card__body">
                      <span className="round-card__title">
                        {round.title}
                        {roundOnAir(round.id) ? <i className="onair-dot" title="Тур в эфире" /> : null}
                      </span>
                      <span className="round-card__meta">
                        {round.tasks.length} заданий · {round.musicTitle}
                      </span>
                    </span>
                    <ChevronDown size={18} className="round-card__chev" />
                  </button>

                  {expanded ? (
                    <div className="task-list">
                      <button
                        type="button"
                        className={`task-row task-row--intro${
                          selection.kind === 'round' && selection.roundId === round.id ? ' is-selected' : ''
                        }`}
                        onClick={() => choose({ kind: 'round', roundId: round.id })}
                        onDoubleClick={() => showNow({ kind: 'round', roundId: round.id })}
                        title="Двойной клик — вывести заставку на экран"
                      >
                        <span className="task-row__thumb task-row__thumb--icon">
                          <Clapperboard size={19} />
                        </span>
                        <span className="task-row__text">
                          <b>Заставка тура</b>
                          <i>«{round.title}»</i>
                        </span>
                        {output.kind === 'round' && output.roundId === round.id ? (
                          <span className="row-badge">
                            <Radio size={12} />
                            В эфире
                          </span>
                        ) : null}
                      </button>

                      {round.tasks.map((task) => {
                        const isSelected = selection.kind === 'task' && selection.taskId === task.id;
                        const isOnAir = output.kind === 'task' && output.taskId === task.id;
                        const shownAnswer = isOnAir && Boolean(output.revealed);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            className={`task-row${isSelected ? ' is-selected' : ''}${
                              shownAnswer ? ' is-answer-open' : ''
                            }`}
                            onClick={() => choose({ kind: 'task', roundId: round.id, taskId: task.id })}
                            onDoubleClick={() => showNow({ kind: 'task', roundId: round.id, taskId: task.id })}
                            title="Двойной клик — вывести задание на экран"
                          >
                            <span className="task-row__num">{task.number}</span>
                            <span className="task-row__thumb">
                              <img src={asset(task.images[0])} alt="" />
                            </span>
                            <span className="task-row__text">
                              <b>Задание {task.number}</b>
                              <i>{task.answer}</i>
                            </span>
                            {isOnAir ? (
                              <span className={`row-badge${shownAnswer ? ' row-badge--answer' : ''}`}>
                                {shownAnswer ? <Eye size={12} /> : <Radio size={12} />}
                                {shownAnswer ? 'Ответ' : 'В эфире'}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="sidebar-label">Пауза и финал</div>
          <div className="special-list">
            <SpecialRow
              active={selection.kind === 'break'}
              onAir={output.kind === 'break'}
              icon={<Coffee size={18} />}
              label="Перерыв"
              caption="Антракт с танцполом"
              onSelect={() => choose({ kind: 'break' })}
              onShowNow={() => showNow({ kind: 'break' })}
            />
            <SpecialRow
              active={selection.kind === 'final'}
              onAir={output.kind === 'final'}
              icon={<Trophy size={18} />}
              label="Финал"
              caption="Награждение победителей"
              onSelect={() => choose({ kind: 'final' })}
              onShowNow={() => showNow({ kind: 'final' })}
            />
          </div>
        </aside>

        <main className="host-main">
          <section className="preview-card panel">
            <div className="panel-head">
              <div>
                <span className="panel-eyebrow">Предпросмотр</span>
                <h2>{previewHeading(selection)}</h2>
              </div>
              <span className={`state-badge${onAir ? ' is-onair' : ''}`}>
                {onAir ? <Radio size={14} /> : <EyeOff size={14} />}
                {onAir ? 'На экране' : 'Не выведено'}
              </span>
            </div>
            <div className="preview-wrap">
              <PreviewFrame state={previewState} className="host-preview" />
            </div>
            <div className="preview-note">
              {selection.kind === 'task' ? (
                <>
                  <Sparkles size={16} />
                  Ответ всегда виден справа. Двойной клик по заданию в списке сразу выводит его на экран.
                </>
              ) : selection.kind === 'round' ? (
                <>
                  <ListVideo size={16} />
                  Выберите задание в списке слева, чтобы увидеть его крупный предпросмотр и ответ.
                </>
              ) : (
                <>
                  <MonitorUp size={16} />
                  Нажмите «Вывести на экран», чтобы показать этот экран гостям.
                </>
              )}
            </div>
          </section>

          <section className="control-deck panel">
            <div className="deck-main">
              <button type="button" className="btn btn--push" onClick={pushSelection}>
                <MonitorUp size={23} />
                <span>
                  <b>{onAir ? 'Показать заново' : 'Вывести на экран'}</b>
                  <i>{selection.kind === 'task' ? 'вопрос для гостей' : previewHeading(selection)}</i>
                </span>
              </button>
              <button
                type="button"
                className={`btn btn--answer${isAnswerShown ? ' is-open' : ''}`}
                onClick={toggleAnswer}
                disabled={selection.kind !== 'task'}
              >
                {isAnswerShown ? <EyeOff size={23} /> : <Eye size={23} />}
                <span>
                  <b>{isAnswerShown ? 'Скрыть ответ' : 'Показать ответ'}</b>
                  <i>
                    {selection.kind === 'task'
                      ? isAnswerShown
                        ? 'вернуть гостей к вопросу'
                        : onAir
                          ? 'открыть ответ на экране'
                          : 'сразу с ответом'
                      : 'доступно для задания'}
                  </i>
                </span>
              </button>
            </div>
            <div className="deck-hints">
              <span>
                <kbd>Enter</kbd> вывести
              </span>
              <span>
                <kbd>Пробел</kbd> ответ
              </span>
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> выбор
              </span>
              <span>
                <kbd>M</kbd> звук
              </span>
              {isElectron ? (
                <span>
                  <kbd>F</kbd> во весь экран
                </span>
              ) : null}
            </div>
          </section>
        </main>

        <aside className="host-sidecol">
          <section className="live-card panel">
            <div className="panel-head panel-head--tight">
              <div>
                <span className="panel-eyebrow">Гостевой экран</span>
                <h2>Сейчас в эфире</h2>
              </div>
              <span className={`live-dot${connected && guestOpen ? ' is-on' : ''}`} title={connectionLabel} />
            </div>
            <PreviewFrame state={output} className="live-preview" />
            <div className="live-caption">
              <span>
                <b>{now.eyebrow}</b>
                {now.title}
              </span>
              <i>LIVE</i>
            </div>
          </section>

          <section
            className="answer-card panel"
            style={answerCardRound ? cardStyle(answerCardRound) : undefined}
          >
            {selectedTask && answerCardRound ? (
              <>
                <div className="answer-card__stripe" />
                <div className="answer-card__top">
                  <span className="answer-card__eyebrow">
                    <KeyRound size={15} />
                    Шпаргалка ведущего
                  </span>
                  <span className="answer-card__num">
                    Задание {selectedTask.number} / {answerCardRound.tasks.length}
                  </span>
                </div>

                <div className="answer-card__prompt">{selectedTask.prompt}</div>

                <div className="answer-card__thumbs">
                  {selectedTask.images.map((image, index) => (
                    <div className="answer-thumb" key={`${image}-${index}`}>
                      <img src={asset(image)} alt="" />
                    </div>
                  ))}
                </div>

                <div className="answer-card__label">
                  <span>Ответ</span>
                  {isAnswerShown ? <i className="answer-card__open">открыт на экране</i> : null}
                </div>
                <div className="answer-card__answer-wrap">
                  <span className="answer-card__answer">{selectedTask.answer}</span>
                </div>
                {selectedTask.answerNote ? (
                  <div className="answer-card__note">{selectedTask.answerNote}</div>
                ) : null}
                <div className="answer-card__foot">
                  <LockKeyhole size={15} />
                  Видно только на панели ведущего
                </div>
              </>
            ) : (
              <>
                <div className="answer-card__stripe" />
                <div className="answer-card__top">
                  <span className="answer-card__eyebrow">
                    <Music2 size={15} />
                    {selection.kind === 'round' || selection.kind === 'cover' || selection.kind === 'break' || selection.kind === 'final'
                      ? 'Подсказка ведущему'
                      : 'Ответ'}
                  </span>
                </div>
                {selectedRound ? (
                  <>
                    <div className="round-summary__kicker">
                      <RoundIcon name={selectedRound.icon} size={24} />
                      {selectedRound.kicker} · заставка тура
                    </div>
                    <div className="round-summary__title">{selectedRound.title}</div>
                    <p className="round-summary__desc">{selectedRound.description}</p>
                    <div className="round-summary__facts">
                      <span>{selectedRound.tasks.length} заданий</span>
                      <span>♪ {selectedRound.musicTitle}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="round-summary__title">
                      {selection.kind === 'cover'
                        ? 'Титульный экран'
                        : selection.kind === 'break'
                          ? 'Перерыв'
                          : 'Финал'}
                    </div>
                    <p className="round-summary__desc">
                      {selection.kind === 'cover'
                        ? 'Красивый старт шоу: название, пять туров и приглашение к игре.'
                        : selection.kind === 'break'
                          ? 'Антракт с танцполом и тремя поводами отвлечься от вопросов.'
                          : 'Барабанная дробь, кубок и признание победителей.'}
                    </p>
                  </>
                )}
                <div className="answer-empty">
                  <Eye size={18} />
                  Выберите задание слева — ответ появится здесь крупно и сразу.
                </div>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

