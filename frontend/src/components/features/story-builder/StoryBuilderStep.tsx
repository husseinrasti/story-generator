import { useProjectStore } from '@/store/projectStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit2, Film, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { Part } from '../../../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

interface StoryBuilderStepProps {
  onEditPart: (id: string) => void;
  onContinue: () => void;
}

export function StoryBuilderStep({ onEditPart, onContinue }: StoryBuilderStepProps) {
  const parts = useProjectStore(state => state.project?.parts || []);
  const addPart = useProjectStore(state => state.addPart);
  const removePart = useProjectStore(state => state.removePart);
  const reorderParts = useProjectStore(state => state.reorderParts);

  const handleAddPart = () => {
    const newPart: Part = {
      id: uuidv4(),
      order: parts.length,
      media_a: { type: 'Image', source: '' },
      layout: 'Single',
      motion_effect: 'Auto',
      duration: 5
    };
    addPart(newPart);
    onEditPart(newPart.id);
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 w-full">
      {/* Step Title */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Story Builder</h1>
        <p className="text-sm text-neutral-500 mt-1">Structure your story by adding and arranging scenes.</p>
      </div>

      {parts.length === 0 ? (
        /* Empty State */
        <Card className="border border-dashed border-neutral-300 bg-white p-12 text-center rounded-2xl shadow-sm">
          <CardContent className="p-0 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
              <Film size={20} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-800">Create your first story part</h3>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                Add an image or video segment, write your narration script, and choose dynamic camera movements.
              </p>
            </div>
            <Button 
              onClick={handleAddPart}
              className="bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl px-6 py-2.5 text-xs font-semibold shadow-sm transition-all"
            >
              <Plus size={14} className="mr-1.5" /> Add Part
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Parts List */
        <div className="space-y-6">
          <div className="space-y-3">
            {parts.map((part, index) => {
              // Extract filename or label from source path
              const sourceLabel = part.media_a.source 
                ? part.media_a.source.split('/').pop()?.split('\\').pop() || part.media_a.source
                : 'No source selected';

              return (
                <Card 
                  key={part.id} 
                  className="group relative overflow-hidden transition-all duration-200 border border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm rounded-xl cursor-pointer"
                  onClick={() => onEditPart(part.id)}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    {/* Reordering Controls */}
                    <div className="flex flex-col gap-1.5 text-neutral-300 group-hover:text-neutral-400 transition-colors">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          reorderParts(part.id, 'up'); 
                        }} 
                        disabled={index === 0} 
                        className="disabled:opacity-20 hover:text-neutral-700 transition-colors"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          reorderParts(part.id, 'down'); 
                        }} 
                        disabled={index === parts.length - 1} 
                        className="disabled:opacity-20 hover:text-neutral-700 transition-colors"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    {/* Meta details */}
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                        Part {index + 1}
                      </div>
                      
                      <div className="flex items-center gap-2 mt-1">
                        <span className="flex items-center gap-1 text-xs text-neutral-800 font-medium truncate">
                          {part.media_a.type === 'Image' ? <ImageIcon size={12} className="text-neutral-400 shrink-0" /> : <Film size={12} className="text-neutral-400 shrink-0" />}
                          <span className="truncate max-w-[180px]">{sourceLabel}</span>
                        </span>
                        
                        <span className="text-[10px] bg-neutral-100 text-neutral-500 font-medium px-1.5 py-0.5 rounded">
                          {part.motion_effect}
                        </span>
                      </div>

                      <div className="text-[11px] text-neutral-500 mt-1 truncate max-w-[280px]">
                        {part.narration_text ? part.narration_text : <span className="italic text-neutral-400">No voice narration</span>}
                      </div>
                    </div>

                    {/* Duration & Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-neutral-400 font-medium pr-1">
                        {part.narration_text ? '~ TTS' : `${part.duration || 5}s`}
                      </span>
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditPart(part.id);
                        }}
                      >
                        <Edit2 size={13} />
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePart(part.id);
                        }}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Add Part Action Button */}
          <button 
            onClick={handleAddPart}
            className="w-full py-4 border-2 border-dashed border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50/50 rounded-2xl text-neutral-600 hover:text-neutral-800 text-sm font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus size={16} /> Add Scene Part
          </button>

          {/* Continue Button */}
          <Button 
            onClick={onContinue}
            className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-2xl font-semibold shadow-sm transition-all flex items-center justify-center gap-2 mt-4"
          >
            Continue to Audio <ArrowRight size={15} />
          </Button>
        </div>
      )}
    </div>
  );
}
