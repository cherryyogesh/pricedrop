'use client';

import React, { useRef, useState, useEffect } from 'react';

interface HeroVideoBackgroundProps {
  videoUrl?: string;
  className?: string;
}

const DEFAULT_VIDEO_URL =
  'https://res.cloudinary.com/dvdbar9un/video/upload/v1786887785/hero-loop_rznxpa.mp4';

export function HeroVideoBackground({
  videoUrl = DEFAULT_VIDEO_URL,
  className = '',
}: HeroVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        // Autoplay policy fallback
      });
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      video.pause();
      setReady(true);
    }
  }, []);

  return (
    <div
      className={`absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-b from-[#fdfdfb] to-[#dce6ec] ${className}`}
      aria-hidden="true"
    >
      {/* Video Loop Layer */}
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setReady(true)}
        className={`w-full h-full object-cover object-[center_62%] transition-opacity duration-1000 ease-out ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* The Paper-Coloured Gradient Veil: Opaque at the top for crisp dark text, releases over the golden tree */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(250,250,247,0.96) 0%, rgba(249,249,245,0.90) 24%, rgba(248,248,244,0.68) 46%, rgba(247,247,243,0.28) 66%, rgba(247,247,243,0) 84%)',
        }}
      />
    </div>
  );
}
