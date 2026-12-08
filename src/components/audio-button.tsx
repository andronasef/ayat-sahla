"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Only one recording plays at a time across the page.
let current: HTMLAudioElement | null = null;

export function AudioButton({ src, label, size = "md" }: { src: string; label: string; size?: "md" | "lg" }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onStop = () => setPlaying(false);
    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onStop);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onStop);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  function toggle() {
    const audio = ref.current;
    if (!audio) return;
    if (audio.paused) {
      if (current && current !== audio) current.pause();
      current = audio;
      void audio.play();
    } else {
      audio.pause();
    }
  }

  const big = size === "lg";
  const ring = `conic-gradient(var(--color-sky-500) ${progress * 360}deg, var(--color-sky-100) 0deg)`;

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `إيقاف ${label}` : `تشغيل ${label}`}
        title={playing ? "إيقاف" : "اسمع الآية"}
        className={`relative inline-flex items-center justify-center rounded-full p-[3px] transition active:scale-95 cursor-pointer ${
          big ? "size-16" : "size-11"
        }`}
        style={{ background: ring }}
      >
        <span
          className={`flex size-full items-center justify-center rounded-full ${
            playing ? "bg-sky-500 text-white" : "bg-surface text-sky-600"
          }`}
        >
          {playing ? (
            <Pause className={big ? "size-7" : "size-5"} fill="currentColor" />
          ) : (
            <Play className={big ? "size-7 translate-x-0.5" : "size-5 translate-x-px"} fill="currentColor" />
          )}
        </span>
      </button>
      <audio ref={ref} src={src} preload="none" />
    </>
  );
}
