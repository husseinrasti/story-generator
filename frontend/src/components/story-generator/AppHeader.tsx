'use client';

import { useState, useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Plus, Folder, Loader2, Trash2 } from 'lucide-react';
import { Project } from '../../../../shared/types';

interface AppHeaderProps {
  onSelectProject: () => void;
}

export function AppHeader({ onSelectProject }: AppHeaderProps) {
  const { project, initNewProject, loadProject, updateTitle, saveProject } = useProjectStore();
  const [projectsDialogOpen, setProjectsDialogOpen] = useState(false);
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const handleFetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const list = await ProjectAPI.listProjects();
      setProjectsList(list);
    } catch (err) {
      console.error('Failed to load projects list', err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (projectsDialogOpen) {
      handleFetchProjects();
    }
  }, [projectsDialogOpen]);

  const handleSelectProject = async (id: string) => {
    try {
      await loadProject(id);
      onSelectProject();
      setProjectsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project? All associated media assets will be deleted.')) return;
    try {
      await ProjectAPI.deleteProject(id);
      handleFetchProjects();
      if (project?.id === id) {
        initNewProject();
        onSelectProject();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewProject = async () => {
    if (confirm('Create a new project? Your current changes are saved.')) {
      await saveProject();
      initNewProject();
      onSelectProject();
    }
  };

  if (!project) return null;

  return (
    <>
      <header className="h-14 border-b border-neutral-200 bg-white flex items-center justify-between px-6 shrink-0 z-30 select-none">
        {/* Left: Projects Button */}
        <div className="flex items-center w-1/3">
          <Button 
            variant="ghost" 
            onClick={() => setProjectsDialogOpen(true)}
            className="text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 h-8 px-2.5 transition-colors"
          >
            <Folder size={14} /> Projects
          </Button>
        </div>

        {/* Center: Editable Title */}
        <div className="flex items-center justify-center w-1/3">
          <Input 
            value={project.title}
            onChange={(e) => updateTitle(e.target.value)}
            onBlur={() => saveProject()}
            placeholder="Untitled Story"
            className="text-xs font-bold bg-transparent border-transparent hover:bg-neutral-50 focus:bg-white focus:border-neutral-200 text-center max-w-[240px] px-2.5 py-1 text-neutral-800 transition-all rounded shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        
        {/* Right: New Project Button */}
        <div className="flex items-center justify-end w-1/3">
          <Button 
            variant="ghost"
            onClick={handleNewProject}
            className="text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg text-xs font-semibold flex items-center gap-1 h-8 px-2.5 transition-colors"
          >
            <Plus size={14} /> New Project
          </Button>
        </div>
      </header>

      {/* Projects List Selector Dialog */}
      <Dialog open={projectsDialogOpen} onOpenChange={setProjectsDialogOpen}>
        <DialogContent className="bg-white border border-neutral-200 text-neutral-900 rounded-2xl max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-neutral-850">Select Project</DialogTitle>
            <DialogDescription className="text-neutral-500 text-xs mt-1">
              Select an existing story draft or delete outdated configurations.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 max-h-[300px] overflow-y-auto space-y-2 mt-2">
            {loadingProjects ? (
              <div className="py-10 flex items-center justify-center text-neutral-400 gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-xs font-semibold">Loading projects...</span>
              </div>
            ) : projectsList.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-10 font-medium">No saved projects found.</p>
            ) : (
              projectsList.map((p) => (
                <div 
                  key={p.id}
                  onClick={() => handleSelectProject(p.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 cursor-pointer transition-all ${
                    project.id === p.id ? 'border-neutral-900 bg-neutral-50' : 'bg-white'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-neutral-800 truncate">{p.title || 'Untitled Story'}</p>
                    <p className="text-[10px] text-neutral-400 font-semibold mt-0.5 uppercase tracking-wide">
                      {p.parts.length} Scenes • {p.ratio} Ratio
                    </p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0 transition-colors"
                    onClick={(e) => handleDeleteProject(e, p.id)}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
