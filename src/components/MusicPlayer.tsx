import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "motion/react";
import { Play, Pause, Volume2, VolumeX, X } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./MusicPlayer.css";

export function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const prefersReduced = useReducedMotion();
  const playerRef = useRef<HTMLDivElement>(null);
  const volumeTimeoutRef = useRef<number | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  // Load saved preferences
  useEffect(() => {
    const savedVolume = localStorage.getItem("musicVolume");
    const savedMuted = localStorage.getItem("musicMuted");

    if (savedVolume !== null) {
      const vol = parseFloat(savedVolume);
      setVolume(vol);
      if (audioRef.current) audioRef.current.volume = vol;
    }
    if (savedMuted !== null) {
      const muted = savedMuted === "true";
      setIsMuted(muted);
      if (audioRef.current) audioRef.current.muted = muted;
    }
  }, []);

  // Initialize audio
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio("/audio/ambient-soundtrack.mp3");
      audioRef.current.loop = true;
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
      
      audioRef.current.addEventListener("error", () => {
        setIsPlaying(false);
      });
      
      audioRef.current.addEventListener("ended", () => {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
      });

      const handleVisibilityChange = () => {
        if (document.hidden && isPlaying) {
          pause();
        }
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);
      return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }
  }, []);

  const fadeIn = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.volume = 0;
    audio.muted = false;
    setIsMuted(false);
    localStorage.setItem("musicMuted", "false");
    
    const duration = 2000;
    const stepTime = duration / 60;
    let currentVolume = 0;
    let step = 0;
    
    if (fadeIntervalRef.current !== null) {
      clearInterval(fadeIntervalRef.current);
    }
    
    audio.volume = 0;
    audio.muted = false;
    
    const fadeInInterval = setInterval(() => {
      currentVolume = Math.min((volume / 60) * (step + 1), volume);
      if (audioRef.current) {
        audioRef.current.volume = currentVolume;
      }
      if (step >= 60) {
        if (fadeIntervalRef.current !== null) {
          clearInterval(fadeIntervalRef.current);
        }
        fadeIntervalRef.current = null;
      }
      step++;
    }, stepTime);
    
    fadeIntervalRef.current = fadeInInterval;
  }, [volume]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.play().then(() => {
      setIsPlaying(true);
      localStorage.setItem("musicEnabled", "true");
      fadeIn();
    }).catch(() => {
      // Autoplay prevented - user must interact
    });
  }, [volume]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (fadeIntervalRef.current !== null) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    audio.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    audio.muted = newMuted;
    localStorage.setItem("musicMuted", String(newMuted));
  }, [isMuted]);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    localStorage.setItem("musicVolume", String(newVolume));
    
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
      if (audioRef.current) audioRef.current.muted = false;
      localStorage.setItem("musicMuted", "false");
    }
  }, [isMuted]);

  const toggleMinimize = useCallback(() => {
    setIsMinimized(!isMinimized);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "m") {
      e.preventDefault();
      toggleMute();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const newVol = Math.min(volume + 0.1, 1);
      setVolume(newVol);
      if (audioRef.current) audioRef.current.volume = newVol;
      localStorage.setItem("musicVolume", String(newVol));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newVol = Math.max(volume - 0.1, 0);
      setVolume(newVol);
      if (audioRef.current) audioRef.current.volume = newVol;
      localStorage.setItem("musicVolume", String(newVol));
    }
  }, [volume, isPlaying, isMuted]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Show/hide volume slider on hover
  useEffect(() => {
    if (showVolume) {
      volumeTimeoutRef.current = setTimeout(() => {
        setShowVolume(false);
      }, 2000);
    }
    return () => {
      if (volumeTimeoutRef.current) clearTimeout(volumeTimeoutRef.current);
    };
  }, [showVolume]);

  // Reduced motion: disable animations but keep player functional
  const transition = prefersReduced
    ? { duration: 0 }
    : { duration: 0.5, ease: [0.4, 0, 0.2, 1] as const };
  const hoverTransition = prefersReduced
    ? { duration: 0 }
    : { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const };
  const waveformTransition = prefersReduced
    ? { duration: 0 }
    : { duration: 1.2, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <motion.div
      ref={playerRef}
      className={`music-player ${isMinimized ? "minimized" : ""} ${isPlaying ? "playing" : ""}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      onMouseEnter={() => setShowVolume(true)}
      onMouseLeave={() => {
        volumeTimeoutRef.current = setTimeout(() => setShowVolume(false), 500);
      }}
    >
      <div className="music-player-content">
        {/* Main play/pause button */}
        <motion.button
          className={`play-button ${isPlaying ? "playing" : ""}`}
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          aria-pressed={isPlaying}
          whileHover={prefersReduced ? undefined : { scale: 1.05 }}
          whileTap={prefersReduced ? undefined : { scale: 0.95 }}
          style={{ 
            willChange: "transform",
            background: isPlaying ? "rgba(145, 184, 242, 0.2)" : "var(--glass-surface)",
            borderColor: isPlaying ? "var(--color-accent)" : "var(--glass-border)",
            boxShadow: isPlaying ? "0 0 20px -4px var(--orb-glow)" : "none",
          }}
        >
          {isPlaying ? (
            <Pause size={20} strokeWidth={2.5} style={{ color: "var(--color-accent)" }} />
          ) : (
            <Play size={20} strokeWidth={2.5} style={{ color: "var(--color-text)" }} />
          )}
          {/* Waveform indicator */}
          {isPlaying && (
            <motion.div 
              className="waveform" 
              animate={prefersReduced ? undefined : { height: [0.2, 1, 0.3, 1, 0.5, 1] }}
              transition={waveformTransition}
              style={{ 
                width: "20px", 
                height: "100%", 
                background: "linear-gradient(to top, var(--color-accent), transparent)",
                borderRadius: "2px",
                opacity: 0.8,
              }}
            />
          )}
        </motion.button>

        {/* Volume control */}
        <motion.div
          className={`volume-control ${showVolume ? "visible" : ""}`}
          initial={{ opacity: 0, width: 0, x: 20 }}
          animate={{ opacity: showVolume ? 1 : 0, width: showVolume ? 120 : 0, x: 0 }}
          transition={hoverTransition}
        >
          <motion.button
            className="volume-button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
            aria-pressed={isMuted}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            style={{ background: "transparent", border: "none", cursor: "pointer", padding: "0.25rem", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            {isMuted ? (
              <VolumeX size={18} strokeWidth={2} style={{ color: "var(--color-text-muted)" }} />
            ) : (
              <Volume2 size={18} strokeWidth={2} style={{ color: "var(--color-text)" }} />
            )}
          </motion.button>
          <input
            type="range"
            className="volume-slider"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            aria-label="Volume"
            style={{ 
              width: "100%", 
              accentColor: "var(--color-accent)",
              cursor: "pointer",
            }}
          />
        </motion.div>

        {/* Minimize button */}
        <motion.button
          className="minimize-button"
          onClick={toggleMinimize}
          aria-label={isMinimized ? "Expand player" : "Minimize player"}
          whileHover={prefersReduced ? undefined : { scale: 1.1 }}
          whileTap={prefersReduced ? undefined : { scale: 0.95 }}
          style={{ 
            background: "transparent", 
            border: "none", 
            cursor: "pointer", 
            padding: "0.25rem", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            color: "var(--color-text-muted)",
          }}
        >
          <X size={16} strokeWidth={2} />
        </motion.button>
      </div>
    </motion.div>
  );
}