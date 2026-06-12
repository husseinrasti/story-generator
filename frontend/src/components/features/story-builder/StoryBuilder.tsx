import { useState, useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { PartList } from './PartList';
import { PartEditor } from './PartEditor';
import { GlobalSettings } from './GlobalSettings';
import { ExportDialog } from './ExportDialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Play, Save, Settings } from 'lucide-react';

export function StoryBuilder() {
  const { project, initNewProject, updateTitle } = useProjectStore();
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    if (!project) {
      initNewProject();
    }
  }, [project, initNewProject]);

  if (!project) return null;

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-white overflow-hidden selection:bg-indigo-500/30">
      
      {/* Top Navigation / Header */}
      <header className="h-16 border-b border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4 w-1/3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Play size={14} fill="white" className="ml-0.5" />
          </div>
          <Input 
            value={project.title}
            onChange={(e) => updateTitle(e.target.value)}
            className="text-lg font-medium bg-transparent border-transparent hover:border-white/10 focus-visible:ring-1 focus-visible:ring-indigo-500 w-full text-white shadow-none px-2"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            className="text-white/60 hover:text-white hover:bg-white/10"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={18} className="mr-2" /> Global Settings
          </Button>
          <Button 
            onClick={() => setExportOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all"
          >
            <Play size={16} className="mr-2" /> Export Video
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Abstract background blobs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3 pointer-events-none" />

        {/* Sidebar: Part List */}
        <div className="w-80 h-full z-10 shrink-0 shadow-2xl">
          <PartList 
            selectedPartId={selectedPartId} 
            onSelectPart={setSelectedPartId} 
          />
        </div>

        {/* Content: Editor */}
        <div className="flex-1 h-full z-10 flex flex-col relative">
          {selectedPartId ? (
            <PartEditor partId={selectedPartId} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-white/30 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Play size={24} className="opacity-50 ml-1" />
              </div>
              <p className="text-lg">Select or create a part to begin editing.</p>
            </div>
          )}
        </div>
      </main>

      <GlobalSettings open={settingsOpen} onOpenChange={setSettingsOpen} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}
