import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Project, Part, Ratio, SubtitleStyle } from '../../../shared/types';
import { ProjectAPI } from '../services/api';

interface ProjectState {
  project: Project | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  initNewProject: () => void;
  loadProject: (id: string) => Promise<void>;
  saveProject: () => Promise<void>;
  
  // Modifiers
  updateTitle: (title: string) => void;
  updateRatio: (ratio: Ratio) => void;
  updateSubtitleStyle: (style: SubtitleStyle) => void;
  updateAudioSettings: (updates: Partial<Project['audio_settings']>) => void;
  
  addPart: (part: Part) => void;
  updatePart: (partId: string, updates: Partial<Part>) => void;
  removePart: (partId: string) => void;
  reorderParts: (partId: string, direction: 'up' | 'down') => void;
}

const createDefaultProject = (): Project => ({
  id: uuidv4(),
  title: 'Untitled Story',
  ratio: '9:16',
  subtitle_style: 'Documentary',
  audio_settings: {
    voice_preset: 'Storytelling',
    speed: 1.0,
  },
  parts: [],
});

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: null,
  isLoading: false,
  error: null,

  initNewProject: () => {
    set({ project: createDefaultProject(), error: null });
  },

  loadProject: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const project = await ProjectAPI.getProject(id);
      set({ project, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to load project', isLoading: false });
    }
  },

  saveProject: async () => {
    const { project } = get();
    if (!project) return;
    
    set({ isLoading: true, error: null });
    try {
      await ProjectAPI.saveProject(project);
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to save project', isLoading: false });
    }
  },

  updateTitle: (title) => set((state) => ({
    project: state.project ? { ...state.project, title } : null
  })),

  updateRatio: (ratio) => set((state) => ({
    project: state.project ? { ...state.project, ratio } : null
  })),

  updateSubtitleStyle: (style) => set((state) => ({
    project: state.project ? { ...state.project, subtitle_style: style } : null
  })),

  updateAudioSettings: (updates) => set((state) => ({
    project: state.project ? { 
      ...state.project, 
      audio_settings: { ...state.project.audio_settings, ...updates } 
    } : null
  })),

  addPart: (part) => set((state) => {
    if (!state.project) return state;
    return {
      project: {
        ...state.project,
        parts: [...state.project.parts, part]
      }
    };
  }),

  updatePart: (partId, updates) => set((state) => {
    if (!state.project) return state;
    return {
      project: {
        ...state.project,
        parts: state.project.parts.map(p => p.id === partId ? { ...p, ...updates } : p)
      }
    };
  }),

  removePart: (partId) => set((state) => {
    if (!state.project) return state;
    return {
      project: {
        ...state.project,
        parts: state.project.parts.filter(p => p.id !== partId)
      }
    };
  }),

  reorderParts: (partId, direction) => set((state) => {
    if (!state.project) return state;
    const parts = [...state.project.parts];
    const index = parts.findIndex(p => p.id === partId);
    if (index === -1) return state;
    
    if (direction === 'up' && index > 0) {
      [parts[index - 1], parts[index]] = [parts[index], parts[index - 1]];
    } else if (direction === 'down' && index < parts.length - 1) {
      [parts[index + 1], parts[index]] = [parts[index], parts[index + 1]];
    }
    
    // Update order indices
    parts.forEach((p, i) => { p.order = i; });
    
    return {
      project: {
        ...state.project,
        parts
      }
    };
  })
}));
