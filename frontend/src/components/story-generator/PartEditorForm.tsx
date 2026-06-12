'use client';

import { useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Image as ImageIcon, Video, Wand2, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { MediaType, LayoutType, MotionEffect, Part } from '../../../../shared/types';

interface PartEditorFormProps {
  partId: string;
  onBack: () => void;
}

export function PartEditorForm({ partId, onBack }: PartEditorFormProps) {
  const project = useProjectStore(state => state.project);
  const updatePart = useProjectStore(state => state.updatePart);
  
  const [downloadingA, setDownloadingA] = useState(false);
  const [downloadingB, setDownloadingB] = useState(false);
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

  const handleMediaChange = (type: 'media_a' | 'media_b', field: string, value: any) => {
    const mediaObj = part[type] || { type: 'Image', source: '' };
    updatePart(part.id, {
      [type]: { ...mediaObj, [field]: value }
    });
  };

  const handleDownload = async (target: 'media_a' | 'media_b') => {
    const mediaObj = part[target];
    if (!mediaObj || !mediaObj.source.trim().startsWith('http')) return;
    
    if (target === 'media_a') setDownloadingA(true);
    else setDownloadingB(true);
    
    setDownloadError(null);
    try {
      const res = await ProjectAPI.downloadMedia(project.id, mediaObj.source.trim());
      handleMediaChange(target, 'source', res.source);
      handleMediaChange(target, 'type', res.type);
    } catch (err: any) {
      console.error(err);
      setDownloadError(err.message || 'Failed to download media asset');
    } finally {
      setDownloadingA(false);
      setDownloadingB(false);
    }
  };

  // Check if media files are downloadable URLs
  const isUrlA = part.media_a.source.trim().startsWith('http');
  const isUrlB = part.media_b?.source.trim().startsWith('http') || false;

  return (
    <div className="max-w-xl mx-auto py-8 px-4 w-full">
      {/* Header back navigation link */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 transition-colors text-sm font-medium mb-6 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Story Parts
      </button>

      {/* Editor Title */}
      <div className="mb-8">
        <span className="text-[10px] font-bold text-neutral-400 tracking-wider uppercase">Scene Editor</span>
        <h1 className="text-2xl font-bold text-neutral-900 mt-1">Configure Part {part.order + 1}</h1>
      </div>

      <div className="space-y-8">
        {/* Section 1: Media Configuration */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">1</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Media Settings</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-4">
            {/* Layout selector */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Screen Layout</Label>
              <Select 
                value={part.layout} 
                onValueChange={(v) => {
                  const newLayout = v as LayoutType;
                  const updates: Partial<Part> = { layout: newLayout };
                  // Instantiate media_b if layout shifts to split
                  if (newLayout !== 'Single' && !part.media_b) {
                    updates.media_b = { type: 'Image', source: '' };
                  }
                  updatePart(part.id, updates);
                }}
              >
                <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                  <SelectItem value="Single">Single Media</SelectItem>
                  <SelectItem value="Media A Top">Split: Media A Top</SelectItem>
                  <SelectItem value="Media B Top">Split: Media B Top</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Media A Card */}
            <div className="pt-4 border-t border-neutral-100 space-y-4">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Media A (Primary)</h4>
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1 space-y-2">
                  <Label className="text-[10px] font-bold text-neutral-500 uppercase">Type</Label>
                  <Select 
                    value={part.media_a.type} 
                    onValueChange={(v) => handleMediaChange('media_a', 'type', v as MediaType)}
                  >
                    <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                      <SelectItem value="Image">Image</SelectItem>
                      <SelectItem value="Video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="col-span-3 space-y-2">
                  <Label className="text-[10px] font-bold text-neutral-500 uppercase">Source Path or URL</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={part.media_a.source}
                      onChange={(e) => handleMediaChange('media_a', 'source', e.target.value)}
                      placeholder="Image/Video path or URL" 
                      className="bg-neutral-50 border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1 text-xs"
                    />
                    {isUrlA && (
                      <Button 
                        onClick={() => handleDownload('media_a')} 
                        disabled={downloadingA}
                        variant="outline" 
                        className="border-neutral-200 hover:bg-neutral-50 text-neutral-700 font-medium rounded-lg text-xs"
                      >
                        {downloadingA ? <Loader2 size={12} className="animate-spin" /> : 'Fetch'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Video Trim Controls A */}
              {part.media_a.type === 'Video' && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-neutral-500 uppercase">Trim Start (seconds)</Label>
                    <Input 
                      type="number" 
                      min={0}
                      step={0.1}
                      value={part.media_a.trim_start || 0}
                      onChange={(e) => handleMediaChange('media_a', 'trim_start', parseFloat(e.target.value) || 0)}
                      className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-neutral-500 uppercase">Trim End (seconds)</Label>
                    <Input 
                      type="number" 
                      min={0}
                      step={0.1}
                      value={part.media_a.trim_end || ''}
                      placeholder="End Time"
                      onChange={(e) => handleMediaChange('media_a', 'trim_end', parseFloat(e.target.value) || undefined)}
                      className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Media B Card (Visible in Split layout) */}
            {part.layout !== 'Single' && part.media_b && (
              <div className="pt-4 border-t border-neutral-100 space-y-4">
                <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Media B (Secondary)</h4>
                <div className="grid grid-cols-4 gap-3">
                  <div className="col-span-1 space-y-2">
                    <Label className="text-[10px] font-bold text-neutral-500 uppercase">Type</Label>
                    <Select 
                      value={part.media_b.type} 
                      onValueChange={(v) => handleMediaChange('media_b', 'type', v as MediaType)}
                    >
                      <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                        <SelectItem value="Image">Image</SelectItem>
                        <SelectItem value="Video">Video</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="col-span-3 space-y-2">
                    <Label className="text-[10px] font-bold text-neutral-500 uppercase">Source Path or URL</Label>
                    <div className="flex gap-2">
                      <Input 
                        value={part.media_b.source}
                        onChange={(e) => handleMediaChange('media_b', 'source', e.target.value)}
                        placeholder="Image/Video path or URL" 
                        className="bg-neutral-50 border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1 text-xs"
                      />
                      {isUrlB && (
                        <Button 
                          onClick={() => handleDownload('media_b')} 
                          disabled={downloadingB}
                          variant="outline" 
                          className="border-neutral-200 hover:bg-neutral-50 text-neutral-700 font-medium rounded-lg text-xs"
                        >
                          {downloadingB ? <Loader2 size={12} className="animate-spin" /> : 'Fetch'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Video Trim Controls B */}
                {part.media_b.type === 'Video' && (
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-neutral-500 uppercase">Trim Start (seconds)</Label>
                      <Input 
                        type="number" 
                        min={0}
                        step={0.1}
                        value={part.media_b.trim_start || 0}
                        onChange={(e) => handleMediaChange('media_b', 'trim_start', parseFloat(e.target.value) || 0)}
                        className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-neutral-500 uppercase">Trim End (seconds)</Label>
                      <Input 
                        type="number" 
                        min={0}
                        step={0.1}
                        value={part.media_b.trim_end || ''}
                        placeholder="End Time"
                        onChange={(e) => handleMediaChange('media_b', 'trim_end', parseFloat(e.target.value) || undefined)}
                        className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {downloadError && (
              <p className="text-xs text-red-500 font-semibold mt-2">{downloadError}</p>
            )}
          </Card>
        </div>

        {/* Section 2: Narration script */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">2</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Narration Settings</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Wand2 size={14} className="text-neutral-400" /> Speech Narration Text
                </Label>
                <span className="text-[10px] bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded font-bold">Optional</span>
              </div>
              <Textarea 
                value={part.narration_text || ''}
                onChange={(e) => updatePart(part.id, { narration_text: e.target.value })}
                placeholder="Type script script for this scene. Local audio synthesiser converts this into voice speech..."
                className="min-h-[100px] bg-neutral-50 border-neutral-200 text-neutral-800 placeholder:text-neutral-400 text-xs leading-relaxed rounded-lg resize-y focus-visible:ring-neutral-400"
              />
            </div>

            {/* Manual Duration (If no narration & Image only) */}
            {!part.narration_text && part.media_a.type === 'Image' && (part.layout === 'Single' || part.media_b?.type === 'Image') && (
              <div className="pt-2 space-y-2">
                <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Scene Duration (seconds)</Label>
                <div className="flex items-center gap-3">
                  <Input 
                    type="number" 
                    min={1} 
                    max={60}
                    value={part.duration || 5}
                    onChange={(e) => updatePart(part.id, { duration: parseFloat(e.target.value) || 5 })}
                    className="bg-neutral-50 border-neutral-200 text-neutral-800 w-24 rounded-lg text-xs"
                  />
                  <span className="text-[11px] text-neutral-400 font-semibold">Duration details required since no voice script exists.</span>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Section 3: Motion */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">3</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Motion Effects</h2>
          </div>
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Motion Effect</Label>
              <Select 
                value={part.motion_effect} 
                onValueChange={(v) => updatePart(part.id, { motion_effect: v as MotionEffect })}
              >
                <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg text-xs">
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
            </div>
          </Card>
        </div>

        {/* Section 4: Preview mockup player */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">4</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Preview mockup</h2>
          </div>
          
          <Card className="border border-neutral-200 bg-white shadow-sm rounded-xl overflow-hidden">
            <div className="aspect-video bg-neutral-950 flex flex-col relative">
              {part.layout === 'Single' ? (
                /* Single Media Preview Layout */
                <div className="w-full h-full flex items-center justify-center relative">
                  {part.media_a.source ? (
                    part.media_a.type === 'Image' ? (
                      <img 
                        src={part.media_a.source.startsWith('http') ? part.media_a.source : `file://${part.media_a.source}`} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="text-center text-neutral-400 space-y-1">
                        <Video size={32} className="mx-auto text-neutral-500" />
                        <p className="text-[11px] font-semibold text-neutral-400">Video source linked</p>
                      </div>
                    )
                  ) : (
                    <span className="text-[11px] text-neutral-500 font-semibold">Empty media frame</span>
                  )}
                </div>
              ) : (
                /* Dual split layout mockup rendering vertical split */
                <div className="w-full h-full flex flex-col">
                  {/* Top Split Panel */}
                  <div className="flex-1 border-b border-neutral-800 flex items-center justify-center relative bg-neutral-900/60 overflow-hidden">
                    <span className="absolute top-2 left-2 text-[9px] font-bold text-neutral-400 uppercase">
                      {part.layout === 'Media A Top' ? 'Media A (Primary)' : 'Media B (Secondary)'}
                    </span>
                    {((part.layout === 'Media A Top' ? part.media_a.source : part.media_b?.source) ? (
                      (part.layout === 'Media A Top' ? part.media_a.type : part.media_b?.type) === 'Image' ? (
                        <img 
                          src={part.layout === 'Media A Top' ? part.media_a.source : part.media_b?.source} 
                          alt="Split Top" 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      ) : <span className="text-[10px] text-neutral-400 font-semibold">Video Segment</span>
                    ) : <span className="text-[10px] text-neutral-500">No media</span>)}
                  </div>
                  
                  {/* Bottom Split Panel */}
                  <div className="flex-1 flex items-center justify-center relative bg-neutral-900/40 overflow-hidden">
                    <span className="absolute top-2 left-2 text-[9px] font-bold text-neutral-400 uppercase">
                      {part.layout === 'Media A Top' ? 'Media B (Secondary)' : 'Media A (Primary)'}
                    </span>
                    {((part.layout === 'Media A Top' ? part.media_b?.source : part.media_a.source) ? (
                      (part.layout === 'Media A Top' ? part.media_b?.type : part.media_a.type) === 'Image' ? (
                        <img 
                          src={part.layout === 'Media A Top' ? part.media_b?.source : part.media_a.source} 
                          alt="Split Bottom" 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      ) : <span className="text-[10px] text-neutral-400 font-semibold">Video Segment</span>
                    ) : <span className="text-[10px] text-neutral-500">No media</span>)}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        <Button 
          onClick={onBack}
          className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold shadow-sm transition-colors mt-4"
        >
          Save & Close
        </Button>
      </div>
    </div>
  );
}
