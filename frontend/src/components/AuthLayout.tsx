import { ReactNode, useEffect, useRef, useState } from 'react';
import { VitaLogoMark } from './VitaLogoMark';

interface AuthLayoutProps {
  titlePrefix: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Full-screen auth wrapper with a vibrant looping concert video backdrop
 * and a transparent frosted-glass card in front.
 */
export function AuthLayout({ titlePrefix, subtitle, children }: AuthLayoutProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 2) {
      setVideoReady(true);
    }
    video.muted = true;
    video.defaultMuted = true;
    video.play().catch(() => {});
  }, []);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101010] px-4 py-12">
      {/* Vibrant Live Concert Background Video */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedData={() => setVideoReady(true)}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover brightness-105 contrast-105 saturate-125 transition-opacity duration-500 ${
          videoReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <source src="/videos/concert-bg.mp4" type="video/mp4" />
      </video>

      {/* Light vignette only so the video stays vibrant and energetic */}
      <div className="pointer-events-none absolute inset-0 bg-black/25" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/35" />

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/25 bg-black/30 p-8 shadow-2xl shadow-black/60 backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <VitaLogoMark size="lg" />
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-white drop-shadow">
            {titlePrefix}{' '}
            <span className="brand-wordmark text-3xl">
              Vita<span className="text-[#C6F135]">.</span>
            </span>
          </h1>
          <p className="mt-1 text-sm text-zinc-200 drop-shadow-sm">{subtitle}</p>
        </div>

        {children}
      </section>
    </main>
  );
}
