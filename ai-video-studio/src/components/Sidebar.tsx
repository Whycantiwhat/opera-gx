import { useEditorStore } from '../store/editorStore';
import { ExportPanel } from './ExportPanel';
import { VoiceoverPanel } from './VoiceoverPanel';

export function Sidebar() {
  const { assets, addAsset, addImageLayerFromAsset } = useEditorStore();

  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      const a = await addAsset(f);
      if (a.type === 'image') {
        addImageLayerFromAsset(a.id);
      }
    }
  };

  return (
    <div className="w-64 border-r border-white/10 bg-surface p-3 flex flex-col gap-3 overflow-y-auto">
      <div>
        <div className="text-xs uppercase opacity-60 mb-2">Assets</div>
        <label className="block border border-dashed border-white/20 rounded p-3 text-sm cursor-pointer hover:bg-white/5">
          <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          Drop or click to add assets
        </label>
        <div className="mt-2 flex flex-col gap-2">
          {assets.map((a) => (
            <div key={a.id} className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 bg-white/10 rounded" />
              <div className="truncate" title={a.name}>{a.name}</div>
            </div>
          ))}
        </div>
    </div>
      <VoiceoverPanel />
      <ExportPanel />
    </div>
  );
}
