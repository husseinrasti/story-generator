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
import { Image as ImageIcon, Video, Wand2, ArrowLeft, Loader2, RefreshCw, UploadCloud } from 'lucide-react';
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
  const [uploadingA, setUploadingA] = useState(false);
  const [uploadingB, setUploadingB] = useState(false);
  const [urlInputA, setUrlInputA] = useState('');
  const [urlInputB, setUrlInputB] = useState('');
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

  const handleUpload = async (target: 'media_a' | 'media_b', files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    
    if (target === 'media_a') setUploadingA(true);
    else setUploadingB(true);
    
    setDownloadError(null);
    try {
      const res = await ProjectAPI.uploadMedia(project.id, file);
      updatePart(part.id, {
        [target]: {
          type: res.type,
          source: res.source,
          duration: res.duration
        }
      });
    } catch (err: any) {
      console.error(err);
      setDownloadError(err.message || 'Failed to upload media file');
    } finally {
      if (target === 'media_a') setUploadingA(false);
      else setUploadingB(false);
    }
  };

  const handleDownload = async (target: 'media_a' | 'media_b', url: string) => {
    if (!url || !url.trim().startsWith('http')) return;
    
    if (target === 'media_a') setDownloadingA(true);
    else setDownloadingB(true);
    
    setDownloadError(null);
    try {
      const res = await ProjectAPI.downloadMedia(project.id, url.trim());
      updatePart(part.id, {
        [target]: {
          type: res.type,
          source: res.source,
          duration: res.duration
        }
      });
    } catch (err: any) {
      console.error(err);
      setDownloadError(err.message || 'Failed to download media asset');
    } finally {
      if (target === 'media_a') setDownloadingA(false);
      else setDownloadingB(false);
    }
  };

  const getPreviewUrl = (p: Part) => {
    const key = `${project.ratio}-${project.subtitle_style}-${project.audio_settings.voice_preset}-${project.audio_settings.speed}-${p.layout}-${p.narration_text || ''}-${p.motion_effect}-${p.duration || 3}-${p.media_a.source}-${p.media_a.trim_start || 0}-${p.media_a.trim_end || ''}-${p.media_b?.source || ''}-${p.media_b?.trim_start || 0}-${p.media_b?.trim_end || ''}-${project.audio_settings.bg_music?.path || ''}-${project.audio_settings.bg_music?.volume || 0}`;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash << 5) - hash + key.charCodeAt(i);
      hash |= 0;
    }
    return `http://localhost:8000/api/v1/projects/${project.id}/parts/${p.id}/preview?t=${hash}`;
  };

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
          
          <Card className="p-5 border-neutral-200 bg-white shadow-sm rounded-xl space-y-6">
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
              
              {!part.media_a.source ? (
                /* Empty state: Upload or Download */
                <div className="flex flex-col gap-3 p-4 border border-dashed border-neutral-200 rounded-xl bg-neutral-50 text-center">
                  <span className="text-xs font-semibold text-neutral-500">Upload from local computer</span>
                  <div>
                    <input 
                      type="file" 
                      accept="image/*,video/*" 
                      className="hidden" 
                      id="upload-media-a" 
                      onChange={(e) => handleUpload('media_a', e.target.files)} 
                    />
                    <label 
                      htmlFor="upload-media-a" 
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-sm"
                    >
                      {uploadingA ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={14} />}
                      Choose File
                    </label>
                  </div>
                  
                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">OR</span>
                  
                  <span className="text-xs font-semibold text-neutral-500">Download from URL</span>
                  <div className="flex gap-2">
                    <Input 
                      value={urlInputA}
                      onChange={(e) => setUrlInputA(e.target.value)}
                      placeholder="https://example.com/asset.jpg" 
                      className="bg-white border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1 text-xs"
                    />
                    <Button 
                      onClick={() => handleDownload('media_a', urlInputA)} 
                      disabled={downloadingA}
                      variant="outline" 
                      className="border-neutral-200 hover:bg-neutral-50 text-neutral-750 font-bold rounded-lg text-xs shrink-0"
                    >
                      {downloadingA ? <Loader2 size={12} className="animate-spin" /> : 'Fetch'}
                    </Button>
                  </div>
                </div>
              ) : (
                /* Populated state */
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border border-neutral-200 rounded-xl bg-neutral-50">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-neutral-200 flex items-center justify-center overflow-hidden shrink-0">
                        {part.media_a.type === 'Image' ? (
                          <img src={`http://localhost:8000/api/v1/media/file?path=${encodeURIComponent(part.media_a.source)}`} className="w-full h-full object-cover" />
                        ) : (
                          <Video size={18} className="text-neutral-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-neutral-800 truncate">{part.media_a.source.split(/[/\\]/).pop()}</p>
                        <p className="text-[10px] text-neutral-450 font-semibold uppercase tracking-wide">
                          {part.media_a.type} {part.media_a.duration ? `• ${part.media_a.duration.toFixed(1)}s` : ''}
                        </p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => updatePart(part.id, { media_a: { type: 'Image', source: '' } })} 
                      variant="ghost" 
                      className="text-xs text-red-500 hover:text-red-650 hover:bg-red-50 px-2.5 py-1.5 h-8 rounded-lg font-bold"
                    >
                      Remove
                    </Button>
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
                          placeholder={part.media_a.duration ? `${part.media_a.duration.toFixed(1)}s` : 'End Time'}
                          onChange={(e) => handleMediaChange('media_a', 'trim_end', parseFloat(e.target.value) || undefined)}
                          className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Media B Card (Visible in Split layout) */}
            {part.layout !== 'Single' && part.media_b && (
              <div className="pt-4 border-t border-neutral-100 space-y-4">
                <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Media B (Secondary)</h4>
                
                {!part.media_b.source ? (
                  /* Empty state: Upload or Download */
                  <div className="flex flex-col gap-3 p-4 border border-dashed border-neutral-200 rounded-xl bg-neutral-50 text-center">
                    <span className="text-xs font-semibold text-neutral-500">Upload from local computer</span>
                    <div>
                      <input 
                        type="file" 
                        accept="image/*,video/*" 
                        className="hidden" 
                        id="upload-media-b" 
                        onChange={(e) => handleUpload('media_b', e.target.files)} 
                      />
                      <label 
                        htmlFor="upload-media-b" 
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-sm"
                      >
                        {uploadingB ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={14} />}
                        Choose File
                      </label>
                    </div>
                    
                    <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">OR</span>
                    
                    <span className="text-xs font-semibold text-neutral-500">Download from URL</span>
                    <div className="flex gap-2">
                      <Input 
                        value={urlInputB}
                        onChange={(e) => setUrlInputB(e.target.value)}
                        placeholder="https://example.com/asset.jpg" 
                        className="bg-white border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1 text-xs"
                      />
                      <Button 
                        onClick={() => handleDownload('media_b', urlInputB)} 
                        disabled={downloadingB}
                        variant="outline" 
                        className="border-neutral-200 hover:bg-neutral-50 text-neutral-750 font-bold rounded-lg text-xs shrink-0"
                      >
                        {downloadingB ? <Loader2 size={12} className="animate-spin" /> : 'Fetch'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Populated state */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-neutral-200 rounded-xl bg-neutral-50">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-lg bg-neutral-200 flex items-center justify-center overflow-hidden shrink-0">
                          {part.media_b.type === 'Image' ? (
                            <img src={`http://localhost:8000/api/v1/media/file?path=${encodeURIComponent(part.media_b.source)}`} className="w-full h-full object-cover" />
                          ) : (
                            <Video size={18} className="text-neutral-500" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-neutral-800 truncate">{part.media_b.source.split(/[/\\]/).pop()}</p>
                          <p className="text-[10px] text-neutral-450 font-semibold uppercase tracking-wide">
                            {part.media_b.type} {part.media_b.duration ? `• ${part.media_b.duration.toFixed(1)}s` : ''}
                          </p>
                        </div>
                      </div>
                      <Button 
                        onClick={() => updatePart(part.id, { media_b: { type: 'Image', source: '' } })} 
                        variant="ghost" 
                        className="text-xs text-red-500 hover:text-red-650 hover:bg-red-50 px-2.5 py-1.5 h-8 rounded-lg font-bold"
                      >
                        Remove
                      </Button>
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
                            placeholder={part.media_b.duration ? `${part.media_b.duration.toFixed(1)}s` : 'End Time'}
                            onChange={(e) => handleMediaChange('media_b', 'trim_end', parseFloat(e.target.value) || undefined)}
                            className="bg-neutral-50 border-neutral-200 text-neutral-850 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    )}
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
                    value={part.duration || 3}
                    onChange={(e) => updatePart(part.id, { duration: parseFloat(e.target.value) || 3 })}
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

        {/* Section 4: Scene Preview */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">4</span>
            <h2 className="text-sm font-semibold text-neutral-800 uppercase tracking-wider">Scene Preview</h2>
          </div>
          
          <Card className="border border-neutral-200 bg-black shadow-sm rounded-xl overflow-hidden relative">
            <div className="aspect-video bg-neutral-950 flex flex-col items-center justify-center relative overflow-hidden">
              <video 
                key={getPreviewUrl(part)}
                src={getPreviewUrl(part)} 
                controls 
                preload="metadata"
                className="w-full h-full object-contain"
              />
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
