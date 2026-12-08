"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Optional ocean ambience synthesizer using Web Audio API.
 * Strictly muted by default until explicitly enabled by the visitor.
 */
export function OceanAmbienceToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggle = async () => {
    if (enabled) {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.25);
      }
      setEnabled(false);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 2.8;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 340;

        // Slow LFO modulating ocean wave swell
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.14;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 180;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.001;

        noise.connect(filter);
        filter.connect(masterGain);
        masterGain.connect(ctx.destination);

        noise.start();
        lfo.start();
        ctxRef.current = ctx;
        gainRef.current = masterGain;
      }

      if (ctxRef.current.state === "suspended") {
        await ctxRef.current.resume();
      }
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(0.16, ctxRef.current.currentTime, 0.4);
      }
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ocean ambience" : "Play ocean ambience"}
      className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/50 bg-[#080F16]/80 px-3.5 py-2 text-xs font-medium tracking-wider text-[#F3E9D2] backdrop-blur-sm transition hover:border-[#C6A15B]"
    >
      {enabled ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[#C6A15B]" />
          <span>Ocean Ambience: On</span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-[#A89B85]" />
          <span>Ocean Ambience: Muted</span>
        </>
      )}
    </button>
  );
}
