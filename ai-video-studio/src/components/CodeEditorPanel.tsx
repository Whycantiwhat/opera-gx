import Editor from '@monaco-editor/react';
import { useEditorStore } from '../store/editorStore';

export function CodeEditorPanel() {
  const { scriptCode, setScriptCode, applyScriptCode } = useEditorStore();

  return (
    <div className="h-full w-full flex flex-col">
      <div className="h-9 border-b border-white/10 flex items-center justify-between px-2 text-xs">
        <div className="opacity-60">Script</div>
        <button
          onClick={applyScriptCode}
          className="h-6 px-2 rounded bg-white/10 hover:bg-white/15 border border-white/10"
        >
          Apply
        </button>
      </div>
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          defaultLanguage="json"
          theme="vs-dark"
          value={scriptCode}
          onChange={(v) => setScriptCode(v || '')}
          options={{ fontSize: 13, minimap: { enabled: false } }}
        />
      </div>
    </div>
  );
}
