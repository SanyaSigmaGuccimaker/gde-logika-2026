export type RoundId = 'r1' | 'r2' | 'r3' | 'r4' | 'r5';

export type TaskLayout = 'trio' | 'duo' | 'solo' | 'formula2' | 'formula3';

export type Task = {
  id: string;
  number: number;
  prompt: string;
  answer: string;
  answerNote?: string;
  layout: TaskLayout;
  images: string[];
};

export type Round = {
  id: RoundId;
  number: number;
  title: string;
  kicker: string;
  description: string;
  color: string;
  color2: string;
  colorDeep: string;
  icon: 'search' | 'calculator' | 'megaphone' | 'pun' | 'music';
  musicTitle: string;
  musicFile: string;
  bpm: number;
  tasks: Task[];
};

export type SceneKind = 'idle' | 'cover' | 'round' | 'task' | 'break' | 'final';

export type StageState = {
  kind: SceneKind;
  roundId?: RoundId;
  taskId?: string;
  revealed?: boolean;
  revealNonce?: number;
  nonce: number;
};

export type Selection =
  | { kind: 'cover' }
  | { kind: 'round'; roundId: RoundId }
  | { kind: 'task'; roundId: RoundId; taskId: string }
  | { kind: 'break' }
  | { kind: 'final' };

export type GuestMessage =
  | { type: 'state'; state: StageState }
  | { type: 'hello' }
  | { type: 'pong' }
  | { type: 'guest-closed' };
