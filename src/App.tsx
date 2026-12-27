import { GuestScreen } from './components/GuestStage';
import { HostPanel } from './components/HostPanel';

export default function App() {
  const screen = new URLSearchParams(window.location.search).get('screen');
  if (screen === 'guest') return <GuestScreen />;
  return <HostPanel />;
}
