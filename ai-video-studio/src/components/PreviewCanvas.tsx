import { useEffect, useMemo, useRef } from 'react';
import { useEditorStore } from '../store/editorStore';
import type { Layer, TextLayer, ImageLayer } from '../types';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function applyAnimations(layer: Layer, t: number): Record<string, number> {
  let opacity = 1;
  let x = (layer as any).props?.x ?? 0.5;
  let y = (layer as any).props?.y ?? 0.5;
  let scale = 1;
  let rotate = 0;
  const rel = Math.min(1, Math.max(0, (t - layer.start) / layer.duration));
  for (const anim of layer.animations || []) {
    const value = lerp(anim.from, anim.to, rel);
    if (anim.property === 'opacity') opacity = value;
    if (anim.property === 'x') x = value;
    if (anim.property === 'y') y = value;
    if (anim.property === 'scale') scale = value;
    if (anim.property === 'rotate') rotate = value;
  }
  return { opacity, x, y, scale, rotate };
}

export function PreviewCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { timeline, currentTime, isPlaying, playbackRate, seek } = useEditorStore();

  useEffect(() => {
    let raf: number | null = null;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (isPlaying) {
        seek(Math.min(timeline.duration, currentTime + dt * playbackRate));
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, playbackRate, timeline.duration, currentTime]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = timeline.width;
    canvas.height = timeline.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // background
    ctx.fillStyle = timeline.backgroundColor || '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const layer of timeline.layers) {
      const t = currentTime;
      if (t < layer.start || t > layer.start + layer.duration) continue;
      const { opacity, x, y, scale, rotate } = applyAnimations(layer, t);
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(x * canvas.width, y * canvas.height);
      ctx.scale(scale, scale);
      ctx.rotate((rotate * Math.PI) / 180);

      if (layer.type === 'text') {
        const l = layer as TextLayer;
        const align = l.props.align || 'left';
        ctx.font = `${l.props.weight || 600} ${l.props.fontSize}px ui-sans-serif, system-ui, -apple-system`;
        ctx.fillStyle = l.props.color;
        ctx.textAlign = align as CanvasTextAlign;
        ctx.textBaseline = 'middle';
        ctx.fillText(l.props.text, 0, 0);
      }

      if (layer.type === 'image') {
        const l = layer as ImageLayer;
        const w = l.props.width * canvas.width;
        const h = l.props.height * canvas.height;
        // simple cache-less draw; for production cache Image objects by src
        const img = new Image();
        img.src = l.props.src;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      }

      ctx.restore();
    }
  };

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeline, currentTime]);

  const scale = useMemo(() => {
    const maxW = 960;
    const maxH = 540;
    const sx = Math.min(1, maxW / timeline.width);
    const sy = Math.min(1, maxH / timeline.height);
    return Math.min(sx, sy);
  }, [timeline.width, timeline.height]);

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: timeline.width * scale, height: timeline.height * scale }}
    />
  );
}
