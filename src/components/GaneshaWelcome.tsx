import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import TechnoSangamMark from './brand/TechnoSangamMark';

interface GaneshaWelcomeProps {
  onComplete: () => void;
}

export default function GaneshaWelcome({ onComplete }: GaneshaWelcomeProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const completionStarted = useRef(false);
  const completionTimer = useRef<number | null>(null);

  const continueToLogin = useCallback(() => {
    if (completionStarted.current) return;
    completionStarted.current = true;
    if (completionTimer.current !== null) window.clearTimeout(completionTimer.current);
    setIsLeaving(true);
    completionTimer.current = window.setTimeout(onComplete, 520);
  }, [onComplete]);

  useEffect(() => {
    completionTimer.current = window.setTimeout(continueToLogin, 11000);
    return () => {
      if (completionTimer.current !== null) window.clearTimeout(completionTimer.current);
    };
  }, [continueToLogin]);

  return (
    <main className={`ganesha-welcome${isLeaving ? ' is-leaving' : ''}`} aria-label="TechnoSangam welcome">
      <video
        className="ganesha-welcome-video"
        autoPlay
        muted
        playsInline
        preload="auto"
        poster="/technosangam-welcome-poster.jpg"
        onEnded={continueToLogin}
        aria-hidden="true"
      >
        <source src="/technosangam-welcome.mp4" type="video/mp4" />
      </video>
      <div className="ganesha-welcome-shade" />
      <div className="ganesha-welcome-glow ganesha-welcome-glow-one" />
      <div className="ganesha-welcome-glow ganesha-welcome-glow-two" />

      <div className="ganesha-welcome-brand"><TechnoSangamMark className="ganesha-welcome-logo" /></div>
      <section className="ganesha-welcome-copy">
        <div className="ganesha-welcome-message">
          <span className="ganesha-welcome-eyebrow"><Sparkles size={14} /> A WARM WELCOME</span>
          <h1>Welcome to <em>TechnoSangam</em></h1>
          <p>May your journey be peaceful, joyful, and well guided.</p>
        </div>
        <button className="ganesha-welcome-continue" type="button" onClick={continueToLogin}>
          Continue to sign in <ArrowRight size={15} />
        </button>
      </section>
      <div className="ganesha-welcome-progress" aria-hidden="true"><i /></div>
    </main>
  );
}
