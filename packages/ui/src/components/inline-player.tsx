'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  type RefObject,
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

import { Button, buttonVariants } from '@workspace/ui/components/button';
import { Timeline } from '@workspace/ui/components/timeline';
import { cn } from '@workspace/ui/lib/utils';

// overflow and border-radius do not clip video in every browser. clip-path
// matches rounded-lg / md:rounded-xl from the app media frame.
const frameClass =
  'overflow-hidden rounded-lg [clip-path:inset(0_round_var(--radius))] md:rounded-xl md:[clip-path:inset(0_round_calc(var(--radius)*1.4))]';

const CHROME_SPRING = {
  type: 'spring' as const,
  bounce: 0.4,
  duration: 0.75,
};

const CHROME_HIDE_DELAY_MS = 1000;

// Keep playing until the frame is fully past the viewport, then resume a
// little before it returns so edge scrolling does not flicker.
const VIEWPORT_MARGIN_PX = 80;

function isFrameInViewport(frame: HTMLElement) {
  const rect = frame.getBoundingClientRect();
  return (
    rect.bottom > -VIEWPORT_MARGIN_PX &&
    rect.top < window.innerHeight + VIEWPORT_MARGIN_PX &&
    rect.right > -VIEWPORT_MARGIN_PX &&
    rect.left < window.innerWidth + VIEWPORT_MARGIN_PX
  );
}

function isVideoWatched(
  frame: HTMLElement,
  video: HTMLVideoElement,
  inView: boolean,
) {
  if (document.fullscreenElement === frame) {
    return true;
  }

  if (document.pictureInPictureElement === video) {
    return true;
  }

  return inView;
}

type VideoWithAudioHints = HTMLVideoElement & {
  mozHasAudio?: boolean;
  webkitAudioDecodedByteCount?: number;
  audioTracks?: { length: number };
  captureStream?: () => MediaStream;
};

function detectVideoHasAudio(video: HTMLVideoElement): boolean | null {
  const media = video as VideoWithAudioHints;

  if (typeof media.mozHasAudio === 'boolean') {
    return media.mozHasAudio;
  }

  if (media.audioTracks && media.audioTracks.length > 0) {
    return true;
  }

  if ((media.webkitAudioDecodedByteCount ?? 0) > 0) {
    return true;
  }

  // captureStream reports tracks once the file is decoded, including silent
  // videos and clips that have not started playing yet.
  if (
    typeof media.captureStream === 'function' &&
    video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
  ) {
    try {
      return media.captureStream().getAudioTracks().length > 0;
    } catch {
      return null;
    }
  }

  return null;
}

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
      style={{ pointerEvents: visible ? undefined : 'none' }}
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

function PlayerTimeline({
  videoRef,
  playing,
  active,
  className,
  onScrubStart,
  onScrubEnd,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  playing: boolean;
  active: boolean;
  className?: string;
  onScrubStart: () => void;
  onScrubEnd: () => void;
}) {
  const seekingRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const ready = duration > 0;

  const syncFromVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const nextDuration = video.duration;
    setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);

    if (!seekingRef.current) {
      setCurrentTime(video.currentTime || 0);
    }
  }, [videoRef]);

  useLayoutEffect(() => {
    syncFromVideo();
  }, [syncFromVideo]);

  useLayoutEffect(() => {
    if (active) {
      syncFromVideo();
    }
  }, [active, syncFromVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.addEventListener('loadedmetadata', syncFromVideo);
    video.addEventListener('durationchange', syncFromVideo);
    video.addEventListener('pause', syncFromVideo);
    video.addEventListener('seeked', syncFromVideo);

    return () => {
      video.removeEventListener('loadedmetadata', syncFromVideo);
      video.removeEventListener('durationchange', syncFromVideo);
      video.removeEventListener('pause', syncFromVideo);
      video.removeEventListener('seeked', syncFromVideo);
    };
  }, [syncFromVideo, videoRef]);

  useEffect(() => {
    if (!playing || !active) {
      return;
    }

    let frame = 0;

    const tick = () => {
      const video = videoRef.current;
      if (video && !seekingRef.current) {
        setCurrentTime(video.currentTime || 0);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, playing, videoRef]);

  useEffect(() => {
    if (playing || !active) {
      return;
    }

    const video = videoRef.current;
    if (!video) {
      return;
    }

    const sync = () => {
      if (!seekingRef.current) {
        setCurrentTime(video.currentTime || 0);
      }
    };

    video.addEventListener('timeupdate', sync);
    return () => video.removeEventListener('timeupdate', sync);
  }, [active, playing, videoRef]);

  function seek(value: number) {
    const video = videoRef.current;
    seekingRef.current = true;
    onScrubStart();
    setCurrentTime(value);

    if (video) {
      video.currentTime = value;
    }
  }

  function finishSeek() {
    seekingRef.current = false;
    onScrubEnd();
  }

  return (
    <Timeline
      className={className}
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
  );
}

function InlinePlayer({
  className,
  controls,
  label = 'Video player',
  muted = false,
  playsInline = true,
  preload = 'metadata',
  poster,
  autoPlay = false,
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
  const hideChromeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const playbackDesiredRef = useRef(Boolean(autoPlay));
  const inViewRef = useRef<boolean | null>(null);
  const syncPlaybackRef = useRef<() => void>(() => {});

  const [playing, setPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [hasAudio, setHasAudio] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [focused, setFocused] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [chromeActive, setChromeActive] = useState(false);
  // null until the pointer is known, so server and client both start hidden.
  const [finePointer, setFinePointer] = useState<boolean | null>(null);

  const posterShowing = Boolean(poster) && !hasStarted;
  const chromeVisible =
    posterShowing ||
    finePointer === false ||
    focused ||
    scrubbing ||
    chromeActive;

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
    playbackDesiredRef.current = Boolean(autoPlay);
    setHasAudio(false);

    if (!video) {
      setPlaying(false);
      setHasStarted(false);
      return;
    }

    setPlaying(!video.paused);
    setHasStarted(!video.paused || video.currentTime > 0);
  }, [autoPlay, videoProps.src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const events = [
      'loadedmetadata',
      'loadeddata',
      'canplay',
      'progress',
      'playing',
      'timeupdate',
    ] as const;
    const retryTimers: Array<ReturnType<typeof setTimeout>> = [];

    const stopListening = () => {
      for (const event of events) {
        video.removeEventListener(event, updateHasAudio);
      }
      for (const timer of retryTimers) {
        clearTimeout(timer);
      }
    };

    const updateHasAudio = () => {
      const detected = detectVideoHasAudio(video);
      if (detected === null) {
        return;
      }

      setHasAudio(detected);
      stopListening();
    };

    updateHasAudio();
    for (const event of events) {
      video.addEventListener(event, updateHasAudio);
    }
    // Cross-origin files cannot use captureStream. Chrome may fill
    // webkitAudioDecodedByteCount after the first load events.
    for (const delay of [250, 1000, 2500]) {
      retryTimers.push(setTimeout(updateHasAudio, delay));
    }

    return stopListening;
  }, [videoProps.src]);

  useEffect(() => {
    const frame = frameRef.current;
    const video = videoRef.current;
    if (!frame || !video) {
      return;
    }

    const syncPlayback = () => {
      const inView = inViewRef.current;
      if (inView === null) {
        return;
      }

      if (!isVideoWatched(frame, video, inView)) {
        if (!video.paused) {
          video.pause();
        }
        return;
      }

      if (
        playbackDesiredRef.current &&
        video.paused &&
        !(video.ended && !video.loop)
      ) {
        void video.play().catch(() => {
          setPlaying(false);
        });
      }
    };

    syncPlaybackRef.current = syncPlayback;

    const setInView = (next: boolean) => {
      inViewRef.current = next;
      syncPlayback();
    };

    setInView(isFrameInViewport(frame));

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry) {
            return;
          }
          setInView(entry.isIntersecting);
        },
        { rootMargin: `${VIEWPORT_MARGIN_PX}px`, threshold: 0 },
      );
      observer.observe(frame);
    }

    const onWatchStateChange = () => {
      syncPlayback();
    };

    document.addEventListener('fullscreenchange', onWatchStateChange);
    video.addEventListener('enterpictureinpicture', onWatchStateChange);
    video.addEventListener('leavepictureinpicture', onWatchStateChange);

    return () => {
      syncPlaybackRef.current = () => {};
      observer?.disconnect();
      document.removeEventListener('fullscreenchange', onWatchStateChange);
      video.removeEventListener('enterpictureinpicture', onWatchStateChange);
      video.removeEventListener('leavepictureinpicture', onWatchStateChange);
    };
  }, [videoProps.src]);

  useEffect(() => {
    return () => {
      if (hideChromeTimeoutRef.current !== null) {
        clearTimeout(hideChromeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      playbackDesiredRef.current = true;
      void video.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    playbackDesiredRef.current = false;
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

  function clearChromeHideTimeout() {
    if (hideChromeTimeoutRef.current !== null) {
      clearTimeout(hideChromeTimeoutRef.current);
      hideChromeTimeoutRef.current = null;
    }
  }

  function scheduleChromeHide() {
    clearChromeHideTimeout();
    hideChromeTimeoutRef.current = setTimeout(() => {
      setChromeActive(false);
      hideChromeTimeoutRef.current = null;
    }, CHROME_HIDE_DELAY_MS);
  }

  function revealChrome() {
    setChromeActive(true);
    scheduleChromeHide();
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setFocused(false);
    scheduleChromeHide();
  }

  function handlePlay(event: SyntheticEvent<HTMLVideoElement>) {
    playbackDesiredRef.current = true;
    setPlaying(true);
    setHasStarted(true);
    onPlay?.(event);
    // Native autoplay can start after the viewport check. Pause again if
    // the frame is still offscreen.
    syncPlaybackRef.current();
  }

  function handlePause(event: SyntheticEvent<HTMLVideoElement>) {
    setPlaying(false);
    onPause?.(event);
  }

  function handleEnded(event: SyntheticEvent<HTMLVideoElement>) {
    if (!event.currentTarget.loop) {
      playbackDesiredRef.current = false;
    }
    setPlaying(!event.currentTarget.paused);
    onEnded?.(event);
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
      data-has-audio={hasAudio ? true : undefined}
      data-fullscreen={isFullscreen ? true : undefined}
      data-poster={posterShowing ? true : undefined}
      data-chrome={chromeVisible ? 'visible' : 'hidden'}
      role="region"
      aria-label={label}
      onPointerEnter={revealChrome}
      onPointerMove={revealChrome}
      onPointerDown={revealChrome}
      onPointerLeave={scheduleChromeHide}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlur}
      className={cn(
        'group/player relative w-full bg-muted',
        'data-[poster=true]:cursor-pointer',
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
        poster={poster}
        autoPlay={autoPlay}
        muted={isMuted}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onDurationChange={onDurationChange}
        onVolumeChange={handleVolumeChange}
      />

      {posterShowing ? (
        <PlayerChrome
          visible={chromeVisible}
          hiddenY={0}
          className="absolute inset-0"
        >
          <button
            type="button"
            aria-label="Play"
            onClick={togglePlay}
            className="group/poster flex size-full cursor-pointer items-center justify-center"
          >
            <span
              className={cn(
                buttonVariants({
                  variant: 'floating',
                  presentation: 'icon',
                  size: 'md',
                }),
                'group-hover/poster:bg-card/60',
              )}
            >
              <PlayIcon />
            </span>
          </button>
        </PlayerChrome>
      ) : null}

      {!posterShowing && showAudio && hasAudio ? (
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

      {!posterShowing && showBottom ? (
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
            <PlayerTimeline
              key={String(videoProps.src ?? '')}
              videoRef={videoRef}
              playing={playing}
              active={chromeVisible}
              className="min-w-0 flex-1"
              onScrubStart={() => setScrubbing(true)}
              onScrubEnd={() => {
                setScrubbing(false);
                scheduleChromeHide();
              }}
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
