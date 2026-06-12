'use client';

import { useState, useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { AppHeader } from '@/components/story-generator/AppHeader';
import { StepIndicator } from '@/components/story-generator/StepIndicator';
import { StoryBuilderStep } from '@/components/story-generator/StoryBuilderStep';
import { PartEditorForm } from '@/components/story-generator/PartEditorForm';
import { AudioStep } from '@/components/story-generator/AudioStep';
import { SubtitlesStep } from '@/components/story-generator/SubtitlesStep';
import { ExportStep } from '@/components/story-generator/ExportStep';

export default function Home() {
  const { project, initNewProject, saveProject } = useProjectStore();
  const [step, setStep] = useState<number>(1);
  const [editingPartId, setEditingPartId] = useState<string | null>(null);

  useEffect(() => {
    if (!project) {
      initNewProject();
    }
  }, [project, initNewProject]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9f9fb] text-neutral-600 text-xs font-semibold">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#f9f9fb] text-neutral-900 overflow-x-hidden selection:bg-neutral-200">
      {/* Top Toolbar Header */}
      <AppHeader onSelectProject={() => { setStep(1); setEditingPartId(null); }} />

      {/* Step Indicator Chevron Bar */}
      {!editingPartId && (
        <StepIndicator currentStep={step} onStepChange={setStep} />
      )}

      {/* Main Page Area */}
      <main className="flex-1 flex flex-col min-h-0 relative z-10">
        {editingPartId ? (
          <PartEditorForm 
            partId={editingPartId} 
            onBack={() => {
              setEditingPartId(null);
              saveProject();
            }} 
          />
        ) : (
          <div className="flex-1 overflow-y-auto">
            {step === 1 && (
              <StoryBuilderStep 
                onEditPart={setEditingPartId} 
                onContinue={() => {
                  saveProject();
                  // Skip Step 2 if no parts have narration text
                  const hasNar = project.parts.some(p => p.narration_text && p.narration_text.trim() !== '');
                  setStep(hasNar ? 2 : 3);
                }} 
              />
            )}
            {step === 2 && (
              <AudioStep 
                onBack={() => {
                  saveProject();
                  setStep(1);
                }} 
                onContinue={() => {
                  saveProject();
                  setStep(3);
                }} 
              />
            )}
            {step === 3 && (
              <SubtitlesStep 
                onBack={() => {
                  saveProject();
                  // Skip Step 2 on back-navigation if no narration text exists
                  const hasNar = project.parts.some(p => p.narration_text && p.narration_text.trim() !== '');
                  setStep(hasNar ? 2 : 1);
                }} 
                onContinue={() => {
                  saveProject();
                  setStep(4);
                }} 
              />
            )}
            {step === 4 && (
              <ExportStep 
                onBack={() => {
                  saveProject();
                  setStep(3);
                }} 
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
