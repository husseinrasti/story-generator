'use client';

import { useProjectStore } from '@/store/projectStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SubtitleStyle } from '../../../../shared/types';

interface SubtitlesStepProps {
  onBack: () => void;
  onContinue: () => void;
}

interface StyleOption {
  id: SubtitleStyle;
  name: string;
  description: string;
  cssClass: string;
  previewText: string;
}

const STYLE_OPTIONS: StyleOption[] = [
  {
    id: 'Documentary',
    name: 'Documentary',
    description: 'Classic sans-serif text with a semi-transparent dark background block.',
    cssClass: 'font-sans text-white text-sm tracking-wide bg-black/60 px-3.5 py-1.5 rounded shadow-sm text-center max-w-[80%]',
    previewText: 'The future belongs to those who believe in their dreams.'
  },
  {
    id: 'News',
    name: 'News',
    description: 'High-contrast black text wrapped in a prominent yellow ticker-style box.',
    cssClass: 'font-mono text-[#0f0f13] bg-yellow-400 font-extrabold text-[11px] tracking-normal uppercase px-3 py-1 border-l-4 border-red-600 max-w-[85%] self-start ml-6 mb-4',
    previewText: 'BREAKING: AUTOMATED PIPELINE SUCCESSFULLY RUNS OFFLINE AI'
  },
  {
    id: 'Minimal',
    name: 'Minimal',
    description: 'Clean, simple light text with plenty of breathing room at the bottom.',
    cssClass: 'font-sans text-neutral-300 font-light text-xs tracking-widest text-center max-w-[80%]',
    previewText: 'simplicity is the ultimate sophistication'
  },
  {
    id: 'Podcast',
    name: 'Podcast',
    description: 'Slightly larger, bold text centered on the screen with a subtle text shadow.',
    cssClass: 'font-sans text-white font-bold text-base text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] max-w-[80%]',
    previewText: '“You just have to start where you are.”'
  },
  {
    id: 'Viral',
    name: 'Viral',
    description: 'High-energy yellow text, extra bold uppercase, styled like modern TikTok clips.',
    cssClass: 'font-sans font-black text-yellow-300 text-lg uppercase tracking-tighter drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] text-center scale-105 animate-pulse max-w-[80%]',
    previewText: 'THIS IS HOW YOU MAKE VIRAL CLIPS!'
  }
];

export function SubtitlesStep({ onBack, onContinue }: SubtitlesStepProps) {
  const project = useProjectStore(state => state.project);
  const updateSubtitleStyle = useProjectStore(state => state.updateSubtitleStyle);

  if (!project) return null;
  const currentStyle = project.subtitle_style;

  const activeOption = STYLE_OPTIONS.find(opt => opt.id === currentStyle) || STYLE_OPTIONS[0];

  return (
    <div className="max-w-xl mx-auto py-10 px-4 w-full animate-in fade-in duration-300">
      {/* Title */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Subtitle Style</h1>
        <p className="text-sm text-neutral-500 mt-1">Select the design preset for captions burned onto your video.</p>
      </div>

      <div className="space-y-8">
        {/* Large Preview Player */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Visual Preview</Label>
          <div className="aspect-video bg-neutral-950 rounded-2xl shadow-sm border border-neutral-200 relative overflow-hidden flex flex-col justify-end items-center pb-6">
            {/* Background mockup picture */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10 flex items-center justify-center pointer-events-none">
              <span className="text-xs text-white/25 font-medium tracking-widest uppercase">Video Frame</span>
            </div>
            
            {/* Subtitle overlay container */}
            <div className="transition-all duration-300 flex justify-center w-full z-10">
              <span className={activeOption.cssClass}>
                {activeOption.previewText}
              </span>
            </div>
          </div>
        </div>

        {/* Styles Selection */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Style Selection</Label>
          
          <div className="space-y-3">
            {STYLE_OPTIONS.map((option) => {
              const isSelected = option.id === currentStyle;
              return (
                <Card 
                  key={option.id}
                  onClick={() => updateSubtitleStyle(option.id)}
                  className={`transition-all duration-200 border rounded-xl cursor-pointer p-4 ${
                    isSelected 
                      ? 'border-neutral-950 bg-neutral-50 shadow-sm' 
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <CardContent className="p-0 flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-neutral-800">{option.name}</h4>
                      <p className="text-xs text-neutral-400 mt-0.5">{option.description}</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-neutral-900 flex items-center justify-center text-white shrink-0">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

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
