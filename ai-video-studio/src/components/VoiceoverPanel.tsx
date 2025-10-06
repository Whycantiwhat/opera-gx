import { useState } from 'react';
import { speak } from '../lib/voice';

export function VoiceoverPanel() {
  const [text, setText] = useState('Welcome to AI Video Studio.');
  const [voice, setVoice] = useState('');

  return (
    <div className="p-3 border-t border-white/10">
      <div className="text-xs uppercase opacity-60 mb-2">Voiceover</div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full h-20 p-2 rounded bg-white/5 border border-white/10 text-sm"
      />
      <div className="mt-2 flex items-center gap-2">
        <input
          placeholder="Voice name (optional)"
          value={voice}
          onChange={(e) => setVoice(e.target.value)}
          className="h-8 px-2 rounded bg-white/5 border border-white/10 text-sm"
        />
        <button
          onClick={() => speak(text, voice)}
          className="h-8 px-3 rounded bg-white/10 hover:bg-white/15 border border-white/10 text-sm"
        >
          Speak
        </button>
      </div>
    </div>
  );
}
