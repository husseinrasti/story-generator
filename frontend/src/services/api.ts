import { Project, Media } from '../../../shared/types';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export const ProjectAPI = {
  /**
   * Create or update a project.
   */
  saveProject: async (project: Project): Promise<Project> => {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    });
    if (!response.ok) {
      throw new Error(`Failed to save project: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Get a project by ID.
   */
  getProject: async (projectId: string): Promise<Project> => {
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch project: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Get a list of all projects.
   */
  listProjects: async (): Promise<Project[]> => {
    const response = await fetch(`${API_BASE_URL}/projects`);
    if (!response.ok) {
      throw new Error(`Failed to fetch projects list: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Delete a project.
   */
  deleteProject: async (projectId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete project: ${response.statusText}`);
    }
  },

  /**
   * Start rendering a project.
   */
  startRender: async (projectId: string): Promise<{ job_id: string; status: string }> => {
    const response = await fetch(`${API_BASE_URL}/render/${projectId}`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error(`Failed to start render: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Get render status for polling.
   */
  getRenderStatus: async (jobId: string): Promise<{ status: string; progress: number; download_url?: string; error?: string }> => {
    const response = await fetch(`${API_BASE_URL}/render/status/${jobId}`);
    if (!response.ok) {
      throw new Error(`Failed to get render status: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Download media from URL to project workspace.
   */
  downloadMedia: async (projectId: string, url: string): Promise<Media & { duration?: number }> => {
    const response = await fetch(`${API_BASE_URL}/media/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ project_id: projectId, url }),
    });
    if (!response.ok) {
      throw new Error(`Failed to download media: ${response.statusText}`);
    }
    return response.json();
  },

  /**
   * Upload media file to project workspace.
   */
  uploadMedia: async (projectId: string, file: File): Promise<Media & { duration?: number }> => {
    const formData = new FormData();
    formData.append('project_id', projectId);
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/media/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Failed to upload media: ${response.statusText}`);
    }
    return response.json();
  }
};
