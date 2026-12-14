'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
  PauseIcon,
  PlayIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
} from '@heroicons/react/20/solid';
import { motion } from 'motion/react';

import { Button } from '@workspace/ui/components/button';
import { Timeline } from '@workspace/ui/components/timeline';
import { cn } from '@workspace/ui/lib/utils';

// overflow and border-radius do not clip video in every browser. clip-path
// matches rounded-lg / md:rounded-xl from the app media frame.
const frameClass =
  'overflow-hidden rounded-lg [clip-path:inset(0_round_var(--radius))] md:rounded-xl md:[clip-path:inset(0_round_calc(var(--radius)*1.4))]';

const CHROME_SPRING = {
  type: 'spring' as const,
  bounce: 0.25,
  duration: 0.4,
};

// Same fill as Button variant="floating", shared by the bar instead of each control.
const floatingSurfaceClass =
  'bg-card/20 text-card-foreground shadow-none backdrop-blur-lg';

const barButtonClass =
  'bg-transparent shadow-none backdrop-blur-none hover:bg-card/60 hover:backdrop-blur-lg';

type InlinePlayerControls = {
  audio?: boolean;
  play?: boolean;
  timeline?: boolean;
  fullscreen?: boolean;
};

type InlinePlayerProps = Omit<
  ComponentProps<'video'>,
  'children' | 'controls'
> & {
  controls?: InlinePlayerControls;
  label?: string;
};

function PlayerChrome({
  visible,
  hiddenY,
  className,
  children,
}: {
  visible: boolean;
  hiddenY: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : hiddenY }}
      transition={CHROME_SPRING}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
    >
      {children}
    </motion.div>
  );
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }

  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;

  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

function InlinePlayer({
  className,
  controls,
  label = 'Video player',
  muted = false,
  playsInline = true,
  preload = 'metadata',
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onLoadedMetadata,
  onDurationChange,
  onVolumeChange,
  ...videoProps
}: InlinePlayerProps) {
  const showAudio = controls?.audio ?? true;
  const showPlay = controls?.play ?? true;
  const showTimeline = controls?.timeline ?? true;
  const showFullscreen = controls?.fullscreen ?? true;
  const showBottom = showPlay || showTimeline || showFullscreen;

  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekingRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  // null until the pointer is known, so server and client both start hidden.
  const [finePointer, setFinePointer] = useState<boolean | null>(null);

  const ready = duration > 0;
  const chromeVisible =
    finePointer === false || hovered || focused || scrubbing;

  useEffect(() => {
    setIsMuted(muted);
  }, [muted]);

  useLayoutEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const nextDuration = video.duration;
    setPlaying(!video.paused);
    setCurrentTime(video.currentTime || 0);
    setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
  }, [videoProps.src]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  function syncTime(video: HTMLVideoElement) {
    const nextDuration = video.duration;
    setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);

    if (!seekingRef.current) {
      setCurrentTime(video.currentTime || 0);
    }
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      void video.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    video.pause();
  }

  function toggleMuted() {
    setIsMuted((current) => !current);
  }

  function toggleFullscreen() {
    const frame = frameRef.current;
    if (!frame) return;

    if (document.fullscreenElement === frame) {
      void document.exitFullscreen();
      return;
    }

    void frame.requestFullscreen().catch(() => {
      // Fullscreen can be denied without a user gesture or in an embedded browser.
    });
  }

  function seek(value: number) {
    const video = videoRef.current;
    seekingRef.current = true;
    setScrubbing(true);
    setCurrentTime(value);

    if (video) {
      video.currentTime = value;
    }
  }

  function finishSeek() {
    seekingRef.current = false;
    setScrubbing(false);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setFocused(false);
  }

  function handlePlay(event: SyntheticEvent<HTMLVideoElement>) {
    setPlaying(true);
    onPlay?.(event);
  }

  function handlePause(event: SyntheticEvent<HTMLVideoElement>) {
    setPlaying(false);
    onPause?.(event);
  }

  function handleEnded(event: SyntheticEvent<HTMLVideoElement>) {
    setPlaying(!event.currentTarget.paused);
    onEnded?.(event);
  }

  function handleTimeUpdate(event: SyntheticEvent<HTMLVideoElement>) {
    if (!seekingRef.current) {
      setCurrentTime(event.currentTarget.currentTime || 0);
    }

    onTimeUpdate?.(event);
  }

  function handleLoadedMetadata(event: SyntheticEvent<HTMLVideoElement>) {
    syncTime(event.currentTarget);
    onLoadedMetadata?.(event);
  }

  function handleDurationChange(event: SyntheticEvent<HTMLVideoElement>) {
    syncTime(event.currentTarget);
    onDurationChange?.(event);
  }

  function handleVolumeChange(event: SyntheticEvent<HTMLVideoElement>) {
    setIsMuted(event.currentTarget.muted);
    onVolumeChange?.(event);
  }

  return (
    <div
      ref={frameRef}
      data-slot="inline-player"
      data-playing={playing ? true : undefined}
      data-muted={isMuted ? true : undefined}
      data-fullscreen={isFullscreen ? true : undefined}
      data-chrome={chromeVisible ? 'visible' : 'hidden'}
      role="region"
      aria-label={label}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlur}
      className={cn(
        'group/player relative w-full bg-muted',
        frameClass,
        'data-[fullscreen=true]:flex data-[fullscreen=true]:h-dvh data-[fullscreen=true]:items-center data-[fullscreen=true]:justify-center data-[fullscreen=true]:rounded-none data-[fullscreen=true]:bg-black data-[fullscreen=true]:[clip-path:none]',
        className,
      )}
    >
      <video
        {...videoProps}
        ref={videoRef}
        className="block h-auto w-full group-data-[fullscreen=true]/player:h-full group-data-[fullscreen=true]/player:object-contain"
        playsInline={playsInline}
        preload={preload}
        muted={isMuted}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={handleDurationChange}
        onVolumeChange={handleVolumeChange}
      />

      {showAudio ? (
        <PlayerChrome
          visible={chromeVisible}
          hiddenY={-8}
          className="absolute top-2 right-2"
        >
          <Button
            type="button"
            variant="floating"
            presentation="icon"
            size="sm"
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Turn audio on' : 'Turn audio off'}
            onClick={toggleMuted}
          >
            {isMuted ? <SpeakerXMarkIcon /> : <SpeakerWaveIcon />}
          </Button>
        </PlayerChrome>
      ) : null}

      {showBottom ? (
        <PlayerChrome
          visible={chromeVisible}
          hiddenY={8}
          className={cn(
            'absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-full p-1',
            floatingSurfaceClass,
            !showTimeline && 'justify-between',
          )}
        >
          {showPlay ? (
            <Button
              type="button"
              variant="floating"
              presentation="icon"
              size="sm"
              className={barButtonClass}
              aria-pressed={playing}
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={togglePlay}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </Button>
          ) : null}

          {showTimeline ? (
            <Timeline
              className="min-w-0 flex-1"
              aria-label="Playback position"
              min={0}
              max={ready ? duration : 100}
              step={0.1}
              value={ready ? Math.min(currentTime, duration) : 0}
              disabled={!ready}
              getAriaValueText={(_formatted, value) => formatTime(value)}
              onValueChange={seek}
              onValueCommitted={finishSeek}
            />
          ) : null}

          {showFullscreen ? (
            <Button
              type="button"
              variant="floating"
              presentation="icon"
              size="sm"
              className={cn(barButtonClass, !showPlay && 'ml-auto')}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <ArrowsPointingInIcon />
              ) : (
                <ArrowsPointingOutIcon />
              )}
            </Button>
          ) : null}
        </PlayerChrome>
      ) : null}
    </div>
  );
}

export { InlinePlayer };
export type { InlinePlayerControls, InlinePlayerProps };
