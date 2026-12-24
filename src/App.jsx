import {lazy, Suspense} from 'react';
import CitySeva from './CitySeva';

const FirebasePortal = lazy(() => import('./FirebasePortal'));
export default function App() {
  const mode = import.meta.env.VITE_DATA_MODE;
  if (import.meta.env.DEV && mode === 'demo') return <CitySeva />;
  if (mode && !['firebase','emulator'].includes(mode)) return <p>Unknown data mode. Check VITE_DATA_MODE.</p>;
  return <Suspense fallback={<p>Loading CitySeva…</p>}><FirebasePortal /></Suspense>;
}
