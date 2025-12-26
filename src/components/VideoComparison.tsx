import { useRef, useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";

interface VideoComparisonProps {
  video1Url: string;
  video2Url: string;
}

export default function VideoComparison({
  video1Url,
  video2Url,
}: VideoComparisonProps) {
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  /* ---------- SLIDER POSITION CALC (X AXIS) ---------- */
  const updateSliderFromClientX = (clientX: number) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = (x / rect.width) * 100;

    setSliderPosition(Math.max(0, Math.min(100, percent)));
  };

  /* ---------- GLOBAL DRAG HANDLING ---------- */
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) updateSliderFromClientX(e.clientX);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isDragging) updateSliderFromClientX(e.touches[0].clientX);
    };

    const stopDrag = () => setIsDragging(false);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchend", stopDrag);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchend", stopDrag);
    };
  }, [isDragging]);

  /* ---------- VIDEO SYNC ---------- */
  useEffect(() => {
    const v1 = video1Ref.current;
    const v2 = video2Ref.current;
    if (!v1 || !v2) return;

    const syncTime = () => {
      if (Math.abs(v1.currentTime - v2.currentTime) > 0.05) {
        v2.currentTime = v1.currentTime;
      }
    };

    const onPlay = () => {
      v2.play().catch(() => {});
      setIsPlaying(true);
    };

    const onPause = () => {
      v2.pause();
      setIsPlaying(false);
    };

    const onSeeked = () => {
      v2.currentTime = v1.currentTime;
    };

    v1.addEventListener("timeupdate", syncTime);
    v1.addEventListener("play", onPlay);
    v1.addEventListener("pause", onPause);
    v1.addEventListener("seeked", onSeeked);

    return () => {
      v1.removeEventListener("timeupdate", syncTime);
      v1.removeEventListener("play", onPlay);
      v1.removeEventListener("pause", onPause);
      v1.removeEventListener("seeked", onSeeked);
    };
  }, []);

  /* ---------- PLAY / PAUSE ---------- */
  const togglePlayPause = async () => {
    const v1 = video1Ref.current;
    const v2 = video2Ref.current;
    if (!v1 || !v2) return;

    if (v1.paused) {
      try {
        await Promise.all([v1.play(), v2.play()]);
        setIsPlaying(true);
      } catch {}
    } else {
      v1.pause();
      v2.pause();
      setIsPlaying(false);
    }
  };

  /* ---------- UI ---------- */
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-8">
      <div className="w-full max-w-5xl">
        <h1 className="mb-8 text-center text-4xl font-bold text-white">
          Horizontal Video Comparison
        </h1>

        <div
          ref={containerRef}
          className="relative aspect-video w-full overflow-hidden rounded-lg shadow-2xl cursor-ew-resize"
          onMouseDown={(e) => updateSliderFromClientX(e.clientX)}
          onTouchStart={(e) =>
            updateSliderFromClientX(e.touches[0].clientX)
          }
        >
          {/* Right video */}
          <video
            ref={video2Ref}
            src={video2Url}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            preload="auto"
            loop
          />

          {/* Left video */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <video
              ref={video1Ref}
              src={video1Url}
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              preload="auto"
              loop
            />
          </div>

          {/* Slider */}
          <div
            className="absolute top-0 bottom-0 z-10"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="relative flex h-full items-center">
              <div className="w-0.5 h-full bg-white" />
              <div
                className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white shadow-lg"
                onMouseDown={() => setIsDragging(true)}
                onTouchStart={() => setIsDragging(true)}
              >
                <div className="space-y-1 rotate-90">
                  <div className="h-0.5 w-6 bg-slate-700" />
                  <div className="h-0.5 w-6 bg-slate-700" />
                  <div className="h-0.5 w-6 bg-slate-700" />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute top-4 left-4 rounded bg-black/50 px-3 py-1 text-sm text-white">
            Video 1
          </div>
          <div className="absolute top-4 right-4 rounded bg-black/50 px-3 py-1 text-sm text-white">
            Video 2
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={togglePlayPause}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white shadow-lg hover:bg-blue-700"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            {isPlaying ? "Pause" : "Play"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Drag horizontally to compare videos
        </p>
      </div>
    </div>
  );
}
