'use client';

import { useProjectStore } from '@/store/projectStore';
import { ChevronRight } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  onStepChange: (step: number) => void;
}

export function StepIndicator({ currentStep, onStepChange }: StepIndicatorProps) {
  const project = useProjectStore(state => state.project);

  if (!project) return null;

  const hasNarration = project.parts.some(p => p.narration_text && p.narration_text.trim() !== '');

  const handleStepClick = (targetStep: number) => {
    // Prevent navigating if no parts added yet (except to step 1)
    if (project.parts.length === 0 && targetStep > 1) {
      return;
    }

    // Handle skip-audio condition
    if (targetStep === 2 && !hasNarration) {
      return; // Skip step 2 if no narration exists
    }

    onStepChange(targetStep);
  };

  return (
    <div className="w-full bg-white/50 border-b border-neutral-100 py-3 flex items-center justify-center select-none z-20">
      <div className="flex items-center gap-2 md:gap-4 text-xs font-semibold text-neutral-400">
        {/* Step 1: Story Builder */}
        <button 
          onClick={() => handleStepClick(1)}
          className={`hover:text-neutral-800 transition-colors ${currentStep === 1 ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' : ''}`}
        >
          1. Story Builder
        </button>
        <ChevronRight size={12} className="text-neutral-300" />

        {/* Step 2: Audio */}
        <button 
          onClick={() => handleStepClick(2)}
          disabled={!hasNarration}
          className={`transition-colors ${
            !hasNarration 
              ? 'opacity-40 cursor-not-allowed text-neutral-400 line-through' 
              : currentStep === 2 
                ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' 
                : 'hover:text-neutral-800'
          }`}
        >
          2. Audio
        </button>
        <ChevronRight size={12} className="text-neutral-300" />

        {/* Step 3: Subtitles */}
        <button 
          onClick={() => handleStepClick(3)}
          className={`hover:text-neutral-800 transition-colors ${currentStep === 3 ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' : ''}`}
        >
          3. Subtitles
        </button>
        <ChevronRight size={12} className="text-neutral-300" />

        {/* Step 4: Export */}
        <button 
          onClick={() => handleStepClick(4)}
          className={`hover:text-neutral-800 transition-colors ${currentStep === 4 ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' : ''}`}
        >
          4. Export
        </button>
      </div>
    </div>
  );
}
