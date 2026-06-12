import { useState, useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Loader2, Download, AlertTriangle, CheckCircle2, Film } from 'lucide-react';
import { Ratio } from '../../../../../shared/types';

interface ExportStepProps {
  onBack: () => void;
}

export function ExportStep({ onBack }: ExportStepProps) {
  const project = useProjectStore(state => state.project);
  const updateRatio = useProjectStore(state => state.updateRatio);
  const saveProject = useProjectStore(state => state.saveProject);

  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>('idle');
  const [jobId, setJobId] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Local settings not saved in Zustand schema directly (for MVP styling)
  const [quality, setQuality] = useState('1080p');
  const [fps, setFps] = useState('30');

  // Calculate estimated total duration
  const estimatedDuration = project?.parts.reduce((acc, part) => {
    if (part.narration_text) {
      // rough estimate of voice length: 150 words per minute (~2.5 words/second)
      const words = part.narration_text.split(/\s+/).filter(Boolean).length;
      return acc + Math.max(words / 2.5, 3.0); // minimum 3s
    }
    return acc + (part.duration || 5);
  }, 0) || 0;

  // Polling render status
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
            setError(res.error || 'Rendering failed on the local backend. Please verify media inputs and FFmpeg configuration.');
          }
        } catch (err: any) {
          console.error('Render polling error:', err);
        }
      }, 1500);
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
      
      // Save project first to register changes in the backend
      await saveProject();
      
      setStatus('starting');
      const res = await ProjectAPI.startRender(project.id);
      setJobId(res.job_id);
      setStatus('rendering');
    } catch (err: any) {
      setExporting(false);
      setStatus('failed');
      setError(err.message || 'Could not connect to the local renderer server.');
    }
  };

  if (!project) return null;

  // Aspect ratio helper styles for mockup player
  const getPlayerAspectClass = () => {
    switch (project.ratio) {
      case '16:9': return 'aspect-video w-full';
      case '1:1': return 'aspect-square max-w-[280px] w-full mx-auto';
      case '9:16':
      default:
        return 'aspect-[9/16] max-h-[300px] w-full mx-auto';
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 w-full">
      {/* Title */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Export Video</h1>
        <p className="text-sm text-neutral-500 mt-1">Render your final story scenes and download the high-quality MP4.</p>
      </div>

      <div className="space-y-8">
        
        {/* State 1: Idle Setting Screen */}
        {status === 'idle' && !exporting && !downloadUrl && !error && (
          <>
            {/* Top: Large Final Preview */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Final Framing Preview</Label>
              <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm overflow-hidden p-4">
                <div className={`${getPlayerAspectClass()} bg-neutral-950 rounded-xl relative flex flex-col items-center justify-center text-center p-6 transition-all duration-300`}>
                  <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/5 to-black/60 flex items-center justify-center pointer-events-none">
                    <Film size={32} className="text-white/20" />
                  </div>
                  
                  {/* Aspect label info overlay */}
                  <span className="absolute top-3 right-3 text-[10px] bg-white/10 text-white border border-white/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    {project.ratio} Aspect
                  </span>
                  
                  <div className="z-10 mt-auto">
                    <p className="text-xs font-semibold text-white/80 tracking-wide truncate max-w-[240px]">
                      {project.title}
                    </p>
                    <p className="text-[10px] text-white/50 mt-0.5 font-medium">
                      {project.parts.length} Scenes • ~{Math.round(estimatedDuration)}s Total
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Below: Export Settings */}
            <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Aspect Ratio</Label>
                  <Select 
                    value={project.ratio} 
                    onValueChange={(v) => updateRatio(v as Ratio)}
                  >
                    <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                      <SelectItem value="9:16">9:16 (TikTok, Reels)</SelectItem>
                      <SelectItem value="16:9">16:9 (YouTube standard)</SelectItem>
                      <SelectItem value="1:1">1:1 (Instagram square)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Resolution</Label>
                  <Select value={quality} onValueChange={(v) => v && setQuality(v)}>
                    <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                      <SelectItem value="720p">720p (Fast)</SelectItem>
                      <SelectItem value="1080p">1080p (Standard)</SelectItem>
                      <SelectItem value="4K">4K (Slow)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <Label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Framerate (FPS)</Label>
                <Select value={fps} onValueChange={(v) => v && setFps(v)}>
                  <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                    <SelectItem value="30">30 FPS (Recommended)</SelectItem>
                    <SelectItem value="60">60 FPS (Ultra Smooth)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Output Info list */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                <div className="space-y-1">
                  <span className="block font-medium">Estimated Duration</span>
                  <span className="block font-bold text-neutral-900 text-sm">~{Math.round(estimatedDuration)}s</span>
                </div>
                <div className="space-y-1 text-right">
                  <span className="block font-medium">Output Format</span>
                  <span className="block font-bold text-neutral-900 text-sm">MP4 Video</span>
                </div>
              </div>

              <Button 
                onClick={handleExport}
                className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold shadow-sm transition-all flex items-center justify-center gap-2 mt-2"
              >
                Export Video
              </Button>
            </Card>

            <Button 
              onClick={onBack}
              variant="outline"
              className="w-full py-3 border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-2xl font-semibold transition-all flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={15} /> Back to Subtitles
            </Button>
          </>
        )}

        {/* State 2: Rendering / Progress Screen */}
        {(exporting || status === 'rendering' || status === 'saving' || status === 'starting' || status === 'generating speech') && (
          <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <Loader2 className="w-10 h-10 animate-spin text-neutral-600 mx-auto" />
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-neutral-800">Compiling your story...</h3>
              <p className="text-xs text-neutral-400 capitalize">Stage: {status.replace('_', ' ')}</p>
            </div>
            
            <div className="space-y-2 max-w-sm mx-auto">
              <Progress value={progress} className="h-1.5 bg-neutral-100" />
              <p className="text-[10px] text-neutral-400 font-semibold">{Math.round(progress)}% Complete</p>
            </div>
            
            <p className="text-[11px] text-neutral-400 italic">
              Generating voiceovers, trimming scenes, and mixing soundtrack channels locally.
            </p>
          </Card>
        )}

        {/* State 3: Success Screen */}
        {status === 'completed' && downloadUrl && (
          <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500 mx-auto border border-green-200">
              <CheckCircle2 size={24} />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-neutral-800">Render Complete!</h3>
              <p className="text-xs text-neutral-400">Your MP4 video is ready and optimized for desktop sharing.</p>
            </div>

            <div className="p-3 bg-neutral-50 rounded-xl max-w-sm mx-auto text-left border border-neutral-100">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Output File</span>
              <p className="text-[11px] font-semibold text-neutral-700 truncate mt-0.5">
                {project.title.replace(' ', '_')}_final.mp4
              </p>
            </div>

            <div className="space-y-3">
              <a 
                href={downloadUrl} 
                target="_blank" 
                rel="noreferrer" 
                download
                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-semibold shadow-sm transition-all flex items-center justify-center gap-1.5 text-sm"
              >
                <Download className="w-4 h-4" /> Download MP4 Video
              </a>
              
              <Button 
                variant="ghost" 
                onClick={() => { setStatus('idle'); setDownloadUrl(null); setJobId(null); }}
                className="w-full text-xs text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50 rounded-xl"
              >
                Modify Settings & Re-Export
              </Button>
            </div>
          </Card>
        )}

        {/* State 4: Error Screen */}
        {error && (
          <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto border border-red-200">
              <AlertTriangle size={24} />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-neutral-800">Rendering Failed</h3>
              <p className="text-xs text-red-500/80 px-4 leading-relaxed font-medium">{error}</p>
            </div>

            <Button 
              variant="outline" 
              onClick={() => { setStatus('idle'); setError(null); }}
              className="w-full py-3 border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl font-semibold"
            >
              Configure Settings & Retry
            </Button>
          </Card>
        )}

      </div>
    </div>
  );
}
