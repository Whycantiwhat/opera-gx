//
import { useEditorStore } from './store/editorStore';
import { CodeEditorPanel } from './components/CodeEditorPanel';
import { Sidebar } from './components/Sidebar';
import { Timeline } from './components/Timeline';
import { Toolbar } from './components/Toolbar';
import { PreviewCanvas } from './components/PreviewCanvas';

function App() {
  const { showCode } = useEditorStore();

  return (
    <div className="h-full w-full bg-background text-white">
      <div className="flex flex-col h-full">
        <Toolbar />
        <div className="flex flex-1 min-h-0">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 flex items-center justify-center p-4 min-h-0">
              <div className="bg-surface rounded-lg shadow-lg p-2 border border-white/10 max-w-full max-h-full">
                <PreviewCanvas />
              </div>
            </div>
            <div className="h-48 border-t border-white/10 bg-surface">
              <Timeline />
            </div>
          </div>
          {showCode && (
            <div className="w-[480px] border-l border-white/10 bg-surface">
              <CodeEditorPanel />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
