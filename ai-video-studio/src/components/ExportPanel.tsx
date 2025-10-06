import { useState } from 'react';
import { getFFmpeg } from '../lib/ffmpeg';
import { useEditorStore } from '../store/editorStore';

export function ExportPanel() {
  const { timeline } = useEditorStore();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  const exportVideo = async () => {
    setBusy(true);
    setUrl(null);
    try {
      const ffmpeg = await getFFmpeg();
      // Placeholder: create a short black video as a sanity check
      const fps = 30;
      const seconds = Math.ceil(timeline.duration);
      const width = timeline.width;
      const height = timeline.height;
      await ffmpeg.writeFile('blank.y4m', new Uint8Array());
      await ffmpeg.exec(
        ['-f', 'lavfi', '-i', `color=c=black:s=${width}x${height}:r=${fps}:d=${seconds}`, '-pix_fmt', 'yuv420p', 'out.mp4']
      );
      const data = (await ffmpeg.readFile('out.mp4')) as Uint8Array;
      const buffer = (data.buffer as ArrayBuffer).slice(
        data.byteOffset,
        data.byteOffset + data.byteLength,
      );
      const blob = new Blob([buffer], { type: 'video/mp4' });
      setUrl(URL.createObjectURL(blob));
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-3 border-t border-white/10">
      <button
        onClick={exportVideo}
        className="h-8 px-3 rounded bg-white/10 hover:bg-white/15 border border-white/10 text-sm"
        disabled={busy}
      >
        {busy ? 'Exporting…' : 'Export MP4'}
      </button>
      {url && (
        <div className="mt-3 text-sm">
          <a className="underline" href={url} download>
            Download out.mp4
          </a>
        </div>
      )}
    </div>
  );
}
