import { useProjectStore } from '@/store/projectStore';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Image as ImageIcon, Video, Wand2 } from 'lucide-react';
import { Part, MediaType, LayoutType, MotionEffect } from '../../../../../shared/types';

export function PartEditor({ partId }: { partId: string }) {
  const project = useProjectStore(state => state.project);
  const updatePart = useProjectStore(state => state.updatePart);
  
  if (!project) return null;
  const part = project.parts.find(p => p.id === partId);
  if (!part) return (
    <div className="flex-1 flex items-center justify-center text-white/30">
      Select a part to edit
    </div>
  );

  const handleMediaChange = (type: 'media_a' | 'media_b', field: string, value: string) => {
    updatePart(part.id, {
      [type]: { ...part[type], [field]: value }
    } as any);
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto bg-black/40">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-white/90 tracking-tight">Edit Part</h1>
          <p className="text-sm text-white/50 mt-1">Configure media, layout, and narration for this scene.</p>
        </div>

        {/* Layout & Motion settings */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label className="text-white/70">Layout Style</Label>
            <Select 
              value={part.layout} 
              onValueChange={(v) => updatePart(part.id, { layout: v as LayoutType })}
            >
              <SelectTrigger className="bg-white/5 border-white/10 text-white shadow-xl hover:bg-white/10 transition-colors">
                <SelectValue placeholder="Select Layout" />
              </SelectTrigger>
              <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                <SelectItem value="Single">Single Media</SelectItem>
                <SelectItem value="Media A Top">Dual: Media A Top</SelectItem>
                <SelectItem value="Media B Top">Dual: Media B Top</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-white/70">Motion Effect</Label>
            <Select 
              value={part.motion_effect} 
              onValueChange={(v) => updatePart(part.id, { motion_effect: v as MotionEffect })}
            >
              <SelectTrigger className="bg-white/5 border-white/10 text-white shadow-xl hover:bg-white/10 transition-colors">
                <SelectValue placeholder="Select Effect" />
              </SelectTrigger>
              <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                <SelectItem value="Auto">Auto Match</SelectItem>
                <SelectItem value="None">None (Static)</SelectItem>
                <SelectItem value="Zoom In">Zoom In</SelectItem>
                <SelectItem value="Zoom Out">Zoom Out</SelectItem>
                <SelectItem value="Pan Left">Pan Left</SelectItem>
                <SelectItem value="Pan Right">Pan Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator className="bg-white/10" />

        {/* Media Selection */}
        <div className="space-y-6">
          <h3 className="text-lg font-medium text-white/80">Media Sources</h3>
          
          <Card className="p-4 bg-white/5 border-white/10">
            <div className="flex gap-4">
              <div className="w-1/4 space-y-3">
                <Label className="text-white/70">Type (Primary)</Label>
                <Select 
                  value={part.media_a.type} 
                  onValueChange={(v) => handleMediaChange('media_a', 'type', v)}
                >
                  <SelectTrigger className="bg-black/40 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                    <SelectItem value="Image"><div className="flex items-center gap-2"><ImageIcon size={14}/> Image</div></SelectItem>
                    <SelectItem value="Video"><div className="flex items-center gap-2"><Video size={14}/> Video</div></SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 space-y-3">
                <Label className="text-white/70">Source URL or Local Path</Label>
                <Input 
                  value={part.media_a.source}
                  onChange={(e) => handleMediaChange('media_a', 'source', e.target.value)}
                  placeholder="https://youtube.com/... or /path/to/file.mp4" 
                  className="bg-black/40 border-white/10 text-white placeholder:text-white/30"
                />
              </div>
            </div>
          </Card>

          {part.layout !== 'Single' && (
            <Card className="p-4 bg-white/5 border-white/10">
              <div className="flex gap-4">
                <div className="w-1/4 space-y-3">
                  <Label className="text-white/70">Type (Secondary)</Label>
                  <Select 
                    value={part.media_b?.type || 'Image'} 
                    onValueChange={(v) => handleMediaChange('media_b', 'type', v)}
                  >
                    <SelectTrigger className="bg-black/40 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e1e24] border-white/10 text-white">
                      <SelectItem value="Image"><div className="flex items-center gap-2"><ImageIcon size={14}/> Image</div></SelectItem>
                      <SelectItem value="Video"><div className="flex items-center gap-2"><Video size={14}/> Video</div></SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-3">
                  <Label className="text-white/70">Source URL or Local Path</Label>
                  <Input 
                    value={part.media_b?.source || ''}
                    onChange={(e) => handleMediaChange('media_b', 'source', e.target.value)}
                    placeholder="https://pinterest.com/... or /path/to/file.png" 
                    className="bg-black/40 border-white/10 text-white placeholder:text-white/30"
                  />
                </div>
              </div>
            </Card>
          )}
        </div>

        <Separator className="bg-white/10" />

        {/* Narration */}
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <Label className="text-white/70 flex items-center gap-2">
              <Wand2 size={16} className="text-indigo-400" />
              Narration Text
            </Label>
            <span className="text-xs text-white/40">Optional</span>
          </div>
          <Textarea 
            value={part.narration_text || ''}
            onChange={(e) => updatePart(part.id, { narration_text: e.target.value })}
            placeholder="Type the script for this scene here. Kokoro AI will synthesize this into a realistic voice..."
            className="min-h-[150px] bg-white/5 border-white/10 text-white text-base leading-relaxed placeholder:text-white/20 resize-y shadow-inner focus-visible:ring-indigo-500"
          />
        </div>

        {/* Fallback Duration for Image Only */}
        {(!part.narration_text && part.media_a.type === 'Image' && (part.layout === 'Single' || part.media_b?.type === 'Image')) && (
          <div className="space-y-3">
            <Label className="text-white/70">Scene Duration (seconds)</Label>
            <Input 
              type="number" 
              min={1} 
              max={60}
              value={part.duration || 3}
              onChange={(e) => updatePart(part.id, { duration: parseFloat(e.target.value) })}
              className="bg-white/5 border-white/10 text-white w-32"
            />
            <p className="text-xs text-amber-400/80">Required since there is no narration or video to determine the length.</p>
          </div>
        )}

      </div>
    </div>
  );
}
