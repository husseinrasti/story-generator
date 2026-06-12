import { useProjectStore } from '@/store/projectStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GripVertical, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Part } from '../../../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export function PartList({ selectedPartId, onSelectPart }: { selectedPartId: string | null, onSelectPart: (id: string) => void }) {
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
      motion_effect: 'Auto'
    };
    addPart(newPart);
    onSelectPart(newPart.id);
  };

  return (
    <div className="flex flex-col h-full bg-white/5 backdrop-blur-xl border-r border-white/10">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
        <h2 className="text-sm font-semibold tracking-wider text-white/80 uppercase">Story Parts</h2>
        <Button onClick={handleAddPart} size="sm" variant="secondary" className="h-8 gap-1 bg-white/10 hover:bg-white/20 text-white border-0 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
          <Plus size={14} /> Add Part
        </Button>
      </div>
      
      <ScrollArea className="flex-1 p-3">
        <div className="space-y-2">
          {parts.map((part, index) => (
            <Card 
              key={part.id} 
              className={`group relative overflow-hidden transition-all duration-300 cursor-pointer border ${selectedPartId === part.id ? 'bg-white/10 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.2)]' : 'bg-black/20 border-white/5 hover:bg-white/5'}`}
              onClick={() => onSelectPart(part.id)}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <div className="flex flex-col gap-1 text-white/30 group-hover:text-white/60 transition-colors">
                  <button onClick={(e) => { e.stopPropagation(); reorderParts(part.id, 'up'); }} disabled={index === 0} className="disabled:opacity-20 hover:text-white transition-colors"><ArrowUp size={14}/></button>
                  <button onClick={(e) => { e.stopPropagation(); reorderParts(part.id, 'down'); }} disabled={index === parts.length - 1} className="disabled:opacity-20 hover:text-white transition-colors"><ArrowDown size={14}/></button>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate text-white/90">Part {index + 1}</div>
                  <div className="text-xs text-white/50 truncate flex items-center gap-2 mt-1">
                    <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10">{part.media_a.type}</span>
                    <span className="truncate">{part.narration_text ? part.narration_text : 'No Narration'}</span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-white/40 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePart(part.id);
                    if (selectedPartId === part.id) onSelectPart('');
                  }}
                >
                  <Trash2 size={14} />
                </Button>
              </CardContent>
            </Card>
          ))}
          {parts.length === 0 && (
            <div className="text-center py-10 text-white/40 text-sm">
              No parts yet. Click "Add Part" to start your story.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
