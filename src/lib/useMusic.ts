"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Music } from "./types";

/** The few parts of the YouTube IFrame Player API this site uses. */
interface YouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  destroy(): void;
}
interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      host: string;
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: { onReady: () => void; onStateChange: (event: { data: number }) => void };
    },
  ) => YouTubePlayer;
}
declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const PLAYING = 1;
const BUFFERING = 3;
let youTubeApi: Promise<YouTubeApi> | undefined;

function loadYouTubeApi(): Promise<YouTubeApi> {
  youTubeApi ??= new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);
  });
  return youTubeApi;
}

export interface MusicControls {
  playing: boolean;
  play: () => void;
  pause: () => void;
  /** Where the YouTube player is drawn. Unused for audio files. */
  screen: RefObject<HTMLDivElement | null>;
}

/** Plays the couple's song from an audio file or a YouTube video. */
export function useMusic(music: Music | null): MusicControls {
  const [playing, setPlaying] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const controls = useRef({ play: () => {}, pause: () => {} });
  const wanted = useRef(false);

  useEffect(() => {
    if (!music) return;
    if (music.kind === "file") {
      const audio = new Audio();
      audio.preload = "none";
      audio.loop = true;
      audio.src = music.src;
      audio.onplay = () => setPlaying(true);
      audio.onpause = () => setPlaying(false);
      // A refusal is fine: the button stays on "play" for the guest to press.
      controls.current = { play: () => void audio.play().catch(() => {}), pause: () => audio.pause() };
      return () => audio.pause();
    }

    let player: YouTubePlayer | undefined;
    let cancelled = false;
    void loadYouTubeApi().then((YT) => {
      if (cancelled || !screen.current) return;
      // YouTube replaces the element it is given, so hand it one React does not own.
      const target = document.createElement("div");
      screen.current.append(target);
      const created = new YT.Player(target, {
        host: "https://www.youtube-nocookie.com",
        videoId: music.youTubeId,
        width: "100%",
        height: "100%",
        playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: music.youTubeId, origin: location.origin },
        events: {
          onReady: () => {
            controls.current = { play: () => created.playVideo(), pause: () => created.pauseVideo() };
            // The guest may have opened the invitation before the player arrived.
            if (wanted.current) created.playVideo();
          },
          onStateChange: ({ data }) => setPlaying(data === PLAYING || data === BUFFERING),
        },
      });
      player = created;
    });
    return () => {
      cancelled = true;
      player?.destroy();
      screen.current?.replaceChildren();
    };
  }, [music]);

  const play = useCallback(() => {
    wanted.current = true;
    controls.current.play();
  }, []);
  const pause = useCallback(() => {
    wanted.current = false;
    controls.current.pause();
  }, []);

  // Go quiet when the guest switches apps or tabs, and resume when they return.
  const isPlaying = useRef(false);
  useEffect(() => {
    isPlaying.current = playing;
  }, [playing]);
  useEffect(() => {
    let resume = false;
    const onVisibility = () => {
      if (document.hidden) {
        resume = isPlaying.current;
        if (resume) controls.current.pause();
      } else if (resume) {
        controls.current.play();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return { playing, play, pause, screen };
}
