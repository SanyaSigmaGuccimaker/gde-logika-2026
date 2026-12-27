import {
  Calculator,
  Megaphone,
  MessageCircleQuestion,
  Music2,
  Search,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';
import type { Round } from '../types';

const ICONS: Record<Round['icon'], LucideIcon> = {
  search: Search,
  calculator: Calculator,
  megaphone: Megaphone,
  pun: MessageCircleQuestion,
  music: Music2,
};

export function RoundIcon({ name, ...props }: { name: Round['icon'] } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon {...props} />;
}
