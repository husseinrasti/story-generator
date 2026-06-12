import { useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Image as ImageIcon, Video, Wand2, ArrowLeft, Loader2 } from 'lucide-react';
import { MediaType, MotionEffect } from '../../../../../shared/types';

interface PartEditorStepProps {
  partId: string;
  onBack: () => void;
}

export function PartEditorStep({ partId, onBack }: PartEditorStepProps) {
  const project = useProjectStore(state => state.project);
  const updatePart = useProjectStore(state => state.updatePart);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!project) return null;
  const part = project.parts.find(p => p.id === partId);
  
  if (!part) {
    return (
      <div className="text-center py-12 text-neutral-500">
        Part not found.
        <Button variant="link" onClick={onBack}>Go Back</Button>
      </div>
    );
  }

  const handleMediaChange = (field: string, value: any) => {
    updatePart(part.id, {
      media_a: { ...part.media_a, [field]: value }
    });
  };

  const handleDownload = async () => {
    const source = part.media_a.source.trim();
    if (!source.startsWith('http')) return;
    
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await ProjectAPI.downloadMedia(project.id, source);
      // Update with the downloaded local source path
      handleMediaChange('source', res.source);
      handleMediaChange('type', res.type);
    } catch (err: any) {
      console.error(err);
      setDownloadError(err.message || 'Failed to download media URL');
    } finally {
      setDownloading(false);
    }
  };

  const isUrl = part.media_a.source.trim().startsWith('http');

  return (
    <div className="max-w-xl mx-auto py-8 px-4 w-full">
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 transition-colors text-sm font-medium mb-6 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Story Parts
      </button>

      {/* Title */}
      <div className="mb-8">
        <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">Scene Editor</span>
        <h1 className="text-2xl font-bold text-neutral-900 mt-1">Configure Part {part.order + 1}</h1>
      </div>

      <div className="space-y-8">
        {/* Section 1: Media */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">1</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Media</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Media Type</Label>
              <Select 
                value={part.media_a.type} 
                onValueChange={(v) => handleMediaChange('type', v as MediaType)}
              >
                <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                  <SelectItem value="Image">
                    <span className="flex items-center gap-2"><ImageIcon size={14} /> Image</span>
                  </SelectItem>
                  <SelectItem value="Video">
                    <span className="flex items-center gap-2"><Video size={14} /> Video</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Source URL or Local Path</Label>
              <div className="flex gap-2">
                <Input 
                  value={part.media_a.source}
                  onChange={(e) => handleMediaChange('source', e.target.value)}
                  placeholder="https://example.com/video.mp4 or local path" 
                  className="bg-neutral-50 border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1"
                />
                {isUrl && (
                  <Button 
                    onClick={handleDownload} 
                    disabled={downloading}
                    variant="outline" 
                    className="border-neutral-200 hover:bg-neutral-50 text-neutral-700 font-medium rounded-lg"
                  >
                    {downloading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      'Download'
                    )}
                  </Button>
                )}
              </div>
              {downloadError && (
                <p className="text-xs text-red-500 mt-1">{downloadError}</p>
              )}
              {part.media_a.source && !isUrl && (
                <p className="text-[11px] text-green-600 font-medium">✓ Local resource linked</p>
              )}
            </div>
          </Card>
        </div>

        {/* Section 2: Narration */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">2</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Narration</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
                <Wand2 size={14} className="text-neutral-400" />
                Script / Speech Text
              </Label>
              <span className="text-[10px] bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded font-medium">Optional</span>
            </div>
            <Textarea 
              value={part.narration_text || ''}
              onChange={(e) => updatePart(part.id, { narration_text: e.target.value })}
              placeholder="Type the script for this scene. The offline TTS engine will speak this aloud..."
              className="min-h-[120px] bg-neutral-50 border-neutral-200 text-neutral-800 placeholder:text-neutral-400 text-sm leading-relaxed rounded-lg resize-y focus-visible:ring-neutral-300"
            />
            
            {/* Fallback Duration for Image Only */}
            {!part.narration_text && part.media_a.type === 'Image' && (
              <div className="pt-2 border-t border-neutral-100 mt-2 space-y-2">
                <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Scene Duration (seconds)</Label>
                <div className="flex items-center gap-3">
                  <Input 
                    type="number" 
                    min={1} 
                    max={60}
                    value={part.duration || 5}
                    onChange={(e) => updatePart(part.id, { duration: parseFloat(e.target.value) || 5 })}
                    className="bg-neutral-50 border-neutral-200 text-neutral-800 w-24 rounded-lg"
                  />
                  <span className="text-xs text-neutral-400 font-medium">Determines how long this static image is displayed.</span>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Section 3: Motion */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">3</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Motion</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-2">
            <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Motion Effect</Label>
            <Select 
              value={part.motion_effect} 
              onValueChange={(v) => updatePart(part.id, { motion_effect: v as MotionEffect })}
            >
              <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                <SelectItem value="Auto">Auto Match</SelectItem>
                <SelectItem value="None">None (Static)</SelectItem>
                <SelectItem value="Zoom In">Zoom In</SelectItem>
                <SelectItem value="Zoom Out">Zoom Out</SelectItem>
                <SelectItem value="Pan Left">Pan Left</SelectItem>
                <SelectItem value="Pan Right">Pan Right</SelectItem>
              </SelectContent>
            </Select>
          </Card>
        </div>

        {/* Section 4: Preview */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">4</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Preview</h2>
          </div>
          
          <Card className="border-neutral-200 bg-white shadow-sm rounded-xl overflow-hidden">
            <div className="aspect-video bg-neutral-100 flex items-center justify-center relative group">
              {part.media_a.source ? (
                part.media_a.type === 'Image' ? (
                  <img 
                    src={part.media_a.source.startsWith('http') ? part.media_a.source : `file://${part.media_a.source}`} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // fallback representation if file cannot be loaded
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-2 px-6 text-center">
                    <Video size={36} className="text-neutral-300" />
                    <p className="text-xs font-medium truncate max-w-full text-neutral-500">
                      {part.media_a.source.split('/').pop()}
                    </p>
                    <span className="text-[10px] bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded font-semibold uppercase">Video Segment</span>
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center text-neutral-400 gap-2">
                  <ImageIcon size={32} className="text-neutral-300 animate-pulse" />
                  <p className="text-xs font-medium">Add media source path or URL above</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        <Button 
          onClick={onBack}
          className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-medium transition-all shadow-sm flex items-center justify-center gap-2 mt-4"
        >
          Save & Close
        </Button>
      </div>
    </div>
  );
}
