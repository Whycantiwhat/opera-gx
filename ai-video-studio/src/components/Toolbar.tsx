import { Play, Pause, Plus, Code } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { cn } from '../utils/cn';

export function Toolbar() {
  const { isPlaying, togglePlay, addTextLayer, setShowCode, showCode, generateFromPrompt } = useEditorStore();

  return (
    <div className="h-12 border-b border-white/10 bg-surface flex items-center gap-2 px-3">
      <button
        className={cn(
          'h-8 px-3 rounded bg-white/10 hover:bg-white/15 transition border border-white/10 text-sm',
        )}
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button
        className="h-8 px-3 rounded bg-white/10 hover:bg-white/15 transition border border-white/10 text-sm flex items-center gap-1"
        onClick={addTextLayer}
      >
        <Plus size={16} /> Text
      </button>
      <PromptInput onGenerate={generateFromPrompt} />
      <div className="flex-1" />
      <button
        className="h-8 px-3 rounded bg-white/10 hover:bg-white/15 transition border border-white/10 text-sm flex items-center gap-1"
        onClick={() => setShowCode(!showCode)}
      >
        <Code size={16} /> Code
      </button>
    </div>
  );
}

function PromptInput({ onGenerate }: { onGenerate: (prompt: string) => void }) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const value = (e.target as HTMLInputElement).value;
      onGenerate(value);
    }
  };
  return (
    <input
      placeholder="Describe your video... (Enter to draft)"
      onKeyDown={handleKeyDown}
      className="h-8 w-[420px] px-3 rounded bg-white/5 border border-white/10 text-sm outline-none focus:ring-2 focus:ring-white/20"
    />
  );
}
