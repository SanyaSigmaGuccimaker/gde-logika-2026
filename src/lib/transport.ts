import type { GuestMessage, RoundId, Selection, StageState } from '../types';
import { getTask } from '../data/game';

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

type MessageListener = (message: GuestMessage) => void;

type ElectronBridge = {
  isElectron: true;
  send: (message: GuestMessage) => void;
  onMessage: (callback: MessageListener) => () => void;
  openGuest: () => void;
  toggleGuestFullscreen: () => void;
  getGuestOpen: () => Promise<boolean>;
  onGuestOpenChange: (callback: (isOpen: boolean) => void) => () => void;
};

declare global {
  interface Window {
    glStage?: ElectronBridge;
  }
}

export type Transport = {
  isElectron: boolean;
  send: (message: GuestMessage) => void;
  subscribe: (callback: MessageListener) => () => void;
};

let broadcastTransport: Transport | null = null;

export function getTransport(): Transport {
  if (window.glStage) {
    const bridge = window.glStage;
    return {
      isElectron: true,
      send: (message) => bridge.send(message),
      subscribe: (callback) => bridge.onMessage(callback),
    };
  }

  if (!broadcastTransport) {
    const channel = new BroadcastChannel('gde-logika-stage');
    broadcastTransport = {
      isElectron: false,
      send: (message) => channel.postMessage(message),
      subscribe: (callback) => {
        const listener = (event: MessageEvent<GuestMessage>) => callback(event.data);
        channel.addEventListener('message', listener);
        return () => channel.removeEventListener('message', listener);
      },
    };
  }
  return broadcastTransport;
}

export const isElectron = () => Boolean(window.glStage);

export function selectionKey(selection: Selection): string {
  if (selection.kind === 'round') return `round:${selection.roundId}`;
  if (selection.kind === 'task') return `task:${selection.taskId}`;
  return selection.kind;
}

export function selectionToState(
  selection: Selection,
  revealed: boolean,
  nonce: number,
  revealNonce = 0,
): StageState {
  if (selection.kind === 'round') {
    return { kind: 'round', roundId: selection.roundId, nonce };
  }
  if (selection.kind === 'task') {
    return {
      kind: 'task',
      roundId: selection.roundId,
      taskId: selection.taskId,
      revealed,
      revealNonce,
      nonce,
    };
  }
  return { kind: selection.kind, nonce };
}

export function outputMatchesSelection(output: StageState, selection: Selection): boolean {
  if (selection.kind === 'task') {
    return output.kind === 'task' && output.taskId === selection.taskId;
  }
  if (selection.kind === 'round') {
    return output.kind === 'round' && output.roundId === selection.roundId;
  }
  return output.kind === selection.kind;
}

export function activeRoundId(state: StageState): RoundId | null {
  if ((state.kind === 'round' || state.kind === 'task') && state.roundId) {
    return state.roundId;
  }
  return null;
}

export function outputTitle(state: StageState): string {
  if (state.kind === 'cover') return 'Титульный экран';
  if (state.kind === 'break') return 'Перерыв';
  if (state.kind === 'final') return 'Финал';
  if (state.kind === 'idle') return 'Ожидание ведущего';
  if (state.kind === 'round') return `Заставка тура${state.roundId ? ` · ${state.roundId.slice(1)}` : ''}`;
  const task = getTask(state.taskId);
  return task ? `Задание ${task.number}${state.revealed ? ' · ответ открыт' : ''}` : 'Задание';
}
