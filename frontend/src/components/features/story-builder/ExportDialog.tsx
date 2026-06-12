import { useState, useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Loader2, Download, AlertCircle } from 'lucide-react';
import { Ratio } from '../../../../../shared/types';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const project = useProjectStore(state => state.project);
  const updateRatio = useProjectStore(state => state.updateRatio);
  const saveProject = useProjectStore(state => state.saveProject);
  
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>('idle');
  const [jobId, setJobId] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quality preset (local state, not saved in Project for MVP)
  const [quality, setQuality] = useState('1080p');

  // Polling effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (exporting && jobId && status !== 'completed' && status !== 'failed') {
      interval = setInterval(async () => {
        try {
          const res = await ProjectAPI.getRenderStatus(jobId);
          setStatus(res.status);
          setProgress(res.progress);
          if (res.status === 'completed') {
            setExporting(false);
            if (res.download_url) {
              setDownloadUrl(res.download_url);
            }
          } else if (res.status === 'failed') {
            setExporting(false);
            setError('Rendering failed. Please check backend logs.');
          }
        } catch (err) {
          console.error('Polling error', err);
        }
      }, 2000); // poll every 2s
    }
    return () => clearInterval(interval);
  }, [exporting, jobId, status]);

  const handleExport = async () => {
    if (!project) return;
    try {
      setExporting(true);
      setProgress(0);
      setStatus('saving');
      setError(null);
      setDownloadUrl(null);
      
      // Save project first to ensure backend has the latest state
      await saveProject();
      
      setStatus('starting');
      const res = await ProjectAPI.startRender(project.id);
      setJobId(res.job_id);
      setStatus('rendering');
    } catch (err: any) {
      setExporting(false);
      setStatus('failed');
      setError(err.message);
    }
  };

  const handleClose = () => {
    if (!exporting) {
      onOpenChange(false);
      // reset state for next time
      setTimeout(() => {
        setProgress(0);
        setStatus('idle');
        setJobId(null);
        setDownloadUrl(null);
        setError(null);
      }, 500);
    }
  };

  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#0f0f13] border-white/10 text-white sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            Export Video
          </DialogTitle>
          <DialogDescription className="text-white/50">
            Configure final output settings and render your story.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          
          {/* Settings block - hide if exporting */}
          {!exporting && status === 'idle' && !downloadUrl && !error && (
            <div className="space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="space-y-2">
                <Label className="text-white/70">Aspect Ratio</Label>
                <Select 
                  value={project.ratio} 
                  onValueChange={(v) => updateRatio(v as Ratio)}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                    <SelectItem value="9:16">9:16 (TikTok, Reels, Shorts)</SelectItem>
                    <SelectItem value="16:9">16:9 (YouTube Standard)</SelectItem>
                    <SelectItem value="1:1">1:1 (Instagram Square)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-white/70">Resolution Quality</Label>
                <Select value={quality} onValueChange={setQuality}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                    <SelectItem value="720p">720p (Fast)</SelectItem>
                    <SelectItem value="1080p">1080p (Standard)</SelectItem>
                    <SelectItem value="4K">4K (High Quality, Slow)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleExport} 
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all"
              >
                Start Rendering
              </Button>
            </div>
          )}

          {/* Progress Block */}
          {(exporting || status === 'rendering') && (
            <div className="space-y-4 text-center animate-in fade-in zoom-in duration-300 py-6">
              <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-lg font-medium text-white/90">Rendering your story...</h3>
                <p className="text-sm text-white/50 capitalize">{status}</p>
              </div>
              <Progress value={progress} className="h-2 bg-white/10" />
              <p className="text-xs text-white/40">{Math.round(progress)}% Complete</p>
            </div>
          )}

          {/* Success Block */}
          {status === 'completed' && downloadUrl && (
            <div className="space-y-4 text-center animate-in fade-in zoom-in duration-300 py-6">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-medium text-white/90">Render Complete!</h3>
                <p className="text-sm text-white/50">Your video is ready to share with the world.</p>
              </div>
              <Button asChild className="w-full bg-green-600 hover:bg-green-500 text-white mt-4 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                <a href={downloadUrl} target="_blank" rel="noreferrer" download>
                  <Download className="mr-2 w-4 h-4" /> Download MP4
                </a>
              </Button>
            </div>
          )}

          {/* Error Block */}
          {error && (
            <div className="space-y-4 text-center animate-in fade-in zoom-in duration-300 py-6">
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-medium text-white/90">Rendering Failed</h3>
                <p className="text-sm text-red-400/80 px-4">{error}</p>
              </div>
              <Button variant="outline" onClick={() => { setStatus('idle'); setError(null); }} className="w-full border-white/10 bg-white/5 hover:bg-white/10 text-white mt-4">
                Try Again
              </Button>
            </div>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
}
