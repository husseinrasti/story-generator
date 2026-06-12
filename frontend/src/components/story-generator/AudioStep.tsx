'use client';

import { useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { ProjectAPI } from '@/services/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Music, Mic, Play, Volume2, Loader2, UploadCloud } from 'lucide-react';
import { VoicePreset } from '../../../../shared/types';

interface AudioStepProps {
  onBack: () => void;
  onContinue: () => void;
}

export function AudioStep({ onBack, onContinue }: AudioStepProps) {
  const project = useProjectStore(state => state.project);
  const updateAudioSettings = useProjectStore(state => state.updateAudioSettings);

  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!project) return null;
  const audio = project.audio_settings;

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    
    setUploading(true);
    setError(null);
    try {
      const res = await ProjectAPI.uploadMedia(project.id, file);
      updateAudioSettings({
        bg_music: {
          path: res.source,
          volume: audio.bg_music?.volume ?? 0.5
        }
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to upload audio file');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    if (!urlInput || !urlInput.trim().startsWith('http')) return;
    
    setDownloading(true);
    setError(null);
    try {
      const res = await ProjectAPI.downloadMedia(project.id, urlInput.trim());
      updateAudioSettings({
        bg_music: {
          path: res.source,
          volume: audio.bg_music?.volume ?? 0.5
        }
      });
      setUrlInput('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to download audio file');
    } finally {
      setDownloading(false);
    }
  };

  const handleRemove = () => {
    updateAudioSettings({ bg_music: undefined });
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 w-full animate-in fade-in duration-300">
      {/* Title */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Audio Settings</h1>
        <p className="text-sm text-neutral-500 mt-1">Configure your narration voice and background soundtrack mix.</p>
      </div>

      <div className="space-y-6">
        {/* Card 1: Narration */}
        <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600">
              <Mic size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-800">Voice Narration</h3>
              <p className="text-xs text-neutral-400">Select voice style and speaking speed.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Voice Preset</Label>
              <Select 
                value={audio.voice_preset} 
                onValueChange={(v) => updateAudioSettings({ voice_preset: v as VoicePreset })}
              >
                <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-800 rounded-lg text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-neutral-200 text-neutral-800">
                  <SelectItem value="Storytelling">Storytelling</SelectItem>
                  <SelectItem value="Documentary">Documentary</SelectItem>
                  <SelectItem value="News">News</SelectItem>
                  <SelectItem value="Dramatic">Dramatic</SelectItem>
                  <SelectItem value="Casual">Casual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center mb-1">
                <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Speech Speed</Label>
                <span className="text-xs text-neutral-600 font-semibold">{audio.speed}x</span>
              </div>
              <Slider 
                value={[audio.speed]} 
                min={0.5} 
                max={2.0} 
                step={0.1}
                onValueChange={(vals) => {
                  const val = Array.isArray(vals) ? vals[0] : vals;
                  updateAudioSettings({ speed: val });
                }}
                className="py-1 cursor-pointer"
              />
            </div>
          </div>
        </Card>

        {/* Card 2: Background Music */}
        <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600">
              <Music size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-800">Background Music</h3>
              <p className="text-xs text-neutral-400">Add subtle background soundtracks to play behind voices.</p>
            </div>
          </div>

          <div className="space-y-4">
            {!audio.bg_music?.path ? (
              /* Empty state: Upload or Download */
              <div className="flex flex-col gap-3 p-4 border border-dashed border-neutral-200 rounded-xl bg-neutral-50 text-center">
                <span className="text-xs font-semibold text-neutral-500">Upload from local computer</span>
                <div>
                  <input 
                    type="file" 
                    accept="audio/*" 
                    className="hidden" 
                    id="upload-bg-music" 
                    onChange={(e) => handleUpload(e.target.files)} 
                  />
                  <label 
                    htmlFor="upload-bg-music" 
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-sm"
                  >
                    {uploading ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={14} />}
                    Choose Audio File
                  </label>
                </div>
                
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">OR</span>
                
                <span className="text-xs font-semibold text-neutral-500">Download from URL</span>
                <div className="flex gap-2">
                  <Input 
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/soundtrack.mp3" 
                    className="bg-white border-neutral-200 text-neutral-800 placeholder:text-neutral-400 rounded-lg flex-1 text-xs"
                  />
                  <Button 
                    onClick={handleDownload} 
                    disabled={downloading}
                    variant="outline" 
                    className="border-neutral-200 hover:bg-neutral-50 text-neutral-750 font-bold rounded-lg text-xs shrink-0"
                  >
                    {downloading ? <Loader2 size={12} className="animate-spin" /> : 'Fetch'}
                  </Button>
                </div>
                {error && <p className="text-[11px] text-red-500 font-medium mt-1">{error}</p>}
              </div>
            ) : (
              /* Populated state */
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-neutral-200 rounded-xl bg-neutral-50">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-neutral-200 flex items-center justify-center shrink-0">
                      <Music size={18} className="text-neutral-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-850 truncate">{audio.bg_music.path.split(/[/\\]/).pop()}</p>
                      <p className="text-[10px] text-neutral-450 font-semibold uppercase tracking-wide">
                        Background Music
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleRemove} 
                    variant="ghost" 
                    className="text-xs text-red-500 hover:text-red-650 hover:bg-red-50 px-2.5 py-1.5 h-8 rounded-lg font-bold"
                  >
                    Remove
                  </Button>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center mb-1">
                    <Label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <Volume2 size={12} className="text-neutral-400" /> Soundtrack Volume
                    </Label>
                    <span className="text-xs text-neutral-600 font-semibold">{Math.round((audio.bg_music?.volume ?? 0.5) * 100)}%</span>
                  </div>
                  <Slider 
                    value={[audio.bg_music?.volume ?? 0.5]} 
                    min={0.0} 
                    max={1.0} 
                    step={0.05}
                    onValueChange={(vals) => {
                      const val = Array.isArray(vals) ? vals[0] : vals;
                      updateAudioSettings({ 
                        bg_music: { ...audio.bg_music!, volume: val } 
                      });
                    }}
                    className="py-1 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Card 3: Audio Preview */}
        <Card className="border border-neutral-200 bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-10 w-10 border-neutral-200 hover:bg-neutral-50 rounded-xl flex items-center justify-center shrink-0 transition-colors"
              >
                <Play size={16} fill="currentColor" className="ml-0.5 text-neutral-700" />
              </Button>
              <div>
                <h4 className="text-xs font-semibold text-neutral-850">Voice Synthesis Preview</h4>
                <p className="text-[11px] text-neutral-400 mt-0.5">Generate and mix a 5-second sample locally.</p>
              </div>
            </div>
            <span className="text-[10px] bg-neutral-100 text-neutral-500 font-semibold px-2 py-0.5 rounded-full uppercase shrink-0">
              Local AI
            </span>
          </div>
        </Card>

        {/* Navigation buttons */}
        <div className="flex gap-4 pt-4">
          <Button 
            onClick={onBack}
            variant="outline"
            className="flex-1 py-3 border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-2xl font-semibold transition-all flex items-center justify-center gap-1.5"
          >
            <ArrowLeft size={15} /> Back
          </Button>
          
          <Button 
            onClick={onContinue}
            className="flex-1 py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-2xl font-semibold shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            Continue <ArrowRight size={15} />
          </Button>
        </div>
      </div>
    </div>
  );
}
