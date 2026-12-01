import { useRef, useState, useEffect } from 'react';
import { CheckCircle } from './icons';
import './Hero.css';

const CLOUDINARY_URL = 'https://res.cloudinary.com/dvdbar9un/video/upload/v1786887785/hero-loop_rznxpa.mp4';
const FEATURES = ['Expense Tracking', 'Smart Budgeting', 'Team Collaboration'];

export default function Hero() {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const play = video.play();
    if (play?.catch) play.catch(() => {});
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
      setReady(true);
    }
  }, []);

  return (
    <section className="hero" id="top">
      <div className="hero__media" aria-hidden="true">
        <video
          ref={videoRef}
          className={`hero__video ${ready ? 'is-ready' : ''}`}
          src={CLOUDINARY_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setReady(true)}
        />
        <div className="hero__veil" />
      </div>

      <div className="hero__body shell">
        <ul className="feats">
          {FEATURES.map((f) => (
            <li key={f} className="feats__item">
              <CheckCircle />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <h1 className="hero__title">
          Simplify Your Business
          <em>Finances</em>
        </h1>

        <p className="hero__sub">
          Track expenses, manage budgets, and gain insights—all in one powerful platform.
        </p>

        <div className="hero__cta">
          <a className="btn btn--light" href="#learn">
            Learn more
          </a>
          <a className="btn btn--ink" href="#try">
            Try It Free Today
          </a>
        </div>
      </div>
    </section>
  );
}
