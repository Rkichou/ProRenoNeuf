import { useEffect, useState } from 'react';
import { applyConsent, readConsent, saveConsent, type Consent } from '../../lib/analytics';
import './AnalyticsConsent.css';

export function AnalyticsConsent() {
  const [open, setOpen] = useState(() => readConsent() === null);
  useEffect(() => {
    const choice = readConsent();
    if (choice) applyConsent(choice);
    const onStorage = () => {
      const next = readConsent();
      applyConsent(next ?? 'denied');
      setOpen(next === null);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  function choose(choice: Consent) { saveConsent(choice); setOpen(false); }
  return <>
    <div className="wrap analytics-preferences"><button type="button" onClick={() => setOpen(true)}>Préférences de mesure d’audience</button></div>
    {open && <section className="analytics-consent" aria-labelledby="analytics-consent-title">
      <div><h2 id="analytics-consent-title">Mesure d’audience</h2><p>Avec votre accord, Google Analytics utilise des cookies pour mesurer la fréquentation de ce site. Vous pouvez refuser ou modifier votre choix à tout moment via les préférences en bas de page.</p></div>
      <div className="analytics-consent-actions"><button type="button" onClick={() => choose('denied')}>Refuser</button><button type="button" onClick={() => choose('granted')}>Accepter</button></div>
    </section>}
  </>;
}
