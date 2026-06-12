import { useProjectStore } from '@/store/projectStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { VoicePreset, SubtitleStyle } from '../../../../../shared/types';

interface GlobalSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSettings({ open, onOpenChange }: GlobalSettingsProps) {
  const project = useProjectStore(state => state.project);
  const updateSubtitleStyle = useProjectStore(state => state.updateSubtitleStyle);
  const updateAudioSettings = useProjectStore(state => state.updateAudioSettings);

  if (!project) return null;

  const audio = project.audio_settings;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0f0f13] border-white/10 text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Global Settings</DialogTitle>
          <DialogDescription className="text-white/50">
            Configure default audio and subtitle settings for the entire project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          
          {/* Subtitles */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wider text-indigo-400 uppercase">Subtitles</h3>
            <div className="space-y-2">
              <Label className="text-white/70">Subtitle Style</Label>
              <Select 
                value={project.subtitle_style} 
                onValueChange={(v) => updateSubtitleStyle(v as SubtitleStyle)}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select Style" />
                </SelectTrigger>
                <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                  <SelectItem value="Documentary">Documentary</SelectItem>
                  <SelectItem value="Viral">Viral</SelectItem>
                  <SelectItem value="News">News</SelectItem>
                  <SelectItem value="Minimal">Minimal</SelectItem>
                  <SelectItem value="Podcast">Podcast</SelectItem>
                  <SelectItem value="None">None (Disabled)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className="bg-white/10" />

          {/* Audio */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold tracking-wider text-indigo-400 uppercase">Audio & Narration</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white/70">Voice Preset</Label>
                <Select 
                  value={audio.voice_preset} 
                  onValueChange={(v) => updateAudioSettings({ voice_preset: v as VoicePreset })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                    <SelectItem value="Storytelling">Storytelling</SelectItem>
                    <SelectItem value="Documentary">Documentary</SelectItem>
                    <SelectItem value="News">News</SelectItem>
                    <SelectItem value="Dramatic">Dramatic</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-white/70">Speech Speed ({audio.speed}x)</Label>
                <Slider 
                  value={[audio.speed]} 
                  min={0.5} 
                  max={2.0} 
                  step={0.1}
                  onValueChange={(vals) => updateAudioSettings({ speed: vals[0] })}
                  className="pt-2"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Label className="text-white/70">Background Music (Optional)</Label>
              <Input 
                placeholder="Path or URL to MP3/WAV" 
                value={audio.bg_music?.path || ''}
                onChange={(e) => updateAudioSettings({ 
                  bg_music: { path: e.target.value, volume: audio.bg_music?.volume || 0.5 } 
                })}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
              />
            </div>

            {audio.bg_music?.path && (
              <div className="space-y-2">
                <Label className="text-white/70">Music Volume ({Math.round((audio.bg_music.volume) * 100)}%)</Label>
                <Slider 
                  value={[audio.bg_music.volume]} 
                  min={0.0} 
                  max={1.0} 
                  step={0.05}
                  onValueChange={(vals) => updateAudioSettings({ 
                    bg_music: { ...audio.bg_music!, volume: vals[0] } 
                  })}
                  className="pt-2"
                />
              </div>
            )}

          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}
