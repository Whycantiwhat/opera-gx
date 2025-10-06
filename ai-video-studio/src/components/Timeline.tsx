import { useMemo } from 'react';
import { useEditorStore } from '../store/editorStore';
import type { Layer } from '../types';

function secondsToPixels(seconds: number, zoom: number): number {
  const basePixelsPerSecond = 80; // base scaling
  return seconds * basePixelsPerSecond * zoom;
}

export function Timeline() {
  const { timeline, currentTime, seek, zoom } = useEditorStore();

  const marks = useMemo(() => {
    const total = Math.ceil(timeline.duration);
    return new Array(total + 1).fill(0).map((_, i) => i);
  }, [timeline.duration]);

  return (
    <div className="h-full w-full text-white">
      <div className="h-8 border-b border-white/10 flex items-end text-[10px] select-none">
        {marks.map((m) => (
          <div
            key={m}
            className="h-full border-r border-white/10 pr-2 flex items-end"
            style={{ width: secondsToPixels(1, zoom) }}
          >
            <div className="opacity-60 mb-1">{m}s</div>
          </div>
        ))}
      </div>
      <div className="relative h-[calc(100%-2rem)]">
        {timeline.layers.map((layer) => (
          <TimelineRow key={layer.id} layer={layer} />
        ))}
        {/* Playhead */}
        <div
          className="absolute top-0 bottom-0 w-px bg-rose-400"
          style={{ left: secondsToPixels(currentTime, zoom) }}
        />
        {/* Scrub area */}
        <div
          className="absolute inset-0"
          onMouseDown={(e) => {
            const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            const x = e.clientX - bounds.left;
            const time = x / secondsToPixels(1, zoom);
            seek(Math.max(0, Math.min(time, timeline.duration)));
          }}
        />
      </div>
    </div>
  );
}

function TimelineRow({ layer }: { layer: Layer }) {
  const { zoom } = useEditorStore();
  const left = secondsToPixels(layer.start, zoom);
  const width = secondsToPixels(layer.duration, zoom);
  return (
    <div className="h-8 border-b border-white/10 relative">
      <div
        className="absolute h-6 top-1 rounded bg-white/10 border border-white/15 px-2 text-[11px] flex items-center"
        style={{ left, width }}
      >
        {layer.name}
      </div>
    </div>
  );
}
