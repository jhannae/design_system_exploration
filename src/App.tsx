import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import React, { useState } from 'react';

// Legacy components retained but new unified studio used
// import { ContextSelector } from './components/ContextSelector';
// import { BaseParameterAndRamp, getRamp } from './components/BaseParameterAndRamp';
// import type { BaseParams } from './components/BaseParameterAndRamp';
import { TypeRampStudio } from './components/TypeRampStudio';
import { DesignSystemProvider } from './components/DesignSystemProvider';
import SpacingWorkbench from './components/SpacingWorkbench';
import SpacingDemo from './components/SpacingDemo';
import PromptScreen, { type PromptContinuePayload } from './components/PromptScreen';
import { DocumentationScreen } from './components/DocumentationScreen';



// import { useState } from 'react';
// import { ContextualVisualization } from './components/ContextualVisualization';

function App() {
  const [step, setStep] = useState<'prompt'|'studio'|'docs'|'spacing'>('prompt');
  const [promptData, setPromptData] = useState<any | null>(null);
  // Expose context/platform state at App level so scenario/platform buttons become interactive
  const [activeContext, setActiveContext] = useState<string | null>(null);
  const [activePlatform, setActivePlatform] = useState<string | null>(null);
  const [docPayload, setDocPayload] = useState<any>(null);
  const [activeDensity, setActiveDensity] = useState<string | null>(null);
  const [showSpacingDemo, setShowSpacingDemo] = useState(false);
  // Persist latest typography parameters/ramp even if docs screen not visited
  const [typoState, setTypoState] = useState<null | { suggestedRamp: number[]; customRamp: number[]; steps: number; negativeSteps: number; ratio: number; rampMode: string; fluidEnabled?: boolean; minViewport?: number; maxViewport?: number; easing?: string }>(null);

  // Developer keyboard toggle for spacing demo (non-invasive)
  // Primary shortcut: Cmd + Option + S (macOS) / Ctrl + Alt + S (Windows/Linux)
  // Fallbacks: add ?spacing=1 to URL OR call window.toggleSpacingDemo() in console.
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const metaPressed = isMac ? e.metaKey : e.ctrlKey; // meta==Cmd on Mac; Ctrl elsewhere.
      const altPressed = e.altKey; // Option on Mac
      const key = e.key.toLowerCase();
      if (metaPressed && altPressed && !e.shiftKey && key === 's') {
        e.preventDefault();
        setShowSpacingDemo(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    // Query param auto-open
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('spacing') === '1') {
        setShowSpacingDemo(true);
      }
    } catch {}
    // Expose global toggle for manual fallback
    (window as any).toggleSpacingDemo = () => setShowSpacingDemo(v => !v);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <FluentProvider theme={webLightTheme} style={{ minHeight: '100vh' }}>
      {step === 'prompt' && (
        <PromptScreen onContinue={(res: PromptContinuePayload)=> { setPromptData(res); setActiveContext(res.context); setActivePlatform(res.platform); setActiveDensity(res.density); setStep('studio'); }} />
      )}
      {step === 'studio' && promptData && (
        <TypeRampStudio
          context={activeContext || promptData.context}
          platform={activePlatform || promptData.platform}
          density={activeDensity || promptData.density}
          rawPrompt={promptData.rawPrompt}
          onRegenerateDocs={(payload: any) => { setDocPayload({ ...payload, rawPrompt: promptData.rawPrompt }); setStep('docs'); }}
          onChangeContext={(c)=> setActiveContext(c)}
          onChangePlatform={(p)=> setActivePlatform(p)}
          onChangeDensity={(d)=> setActiveDensity(d)}
          onGoSpacing={()=> setStep('spacing')}
          onTypographyUpdate={(p)=> setTypoState(p)}
        />
      )}
      {step === 'spacing' && promptData && activeContext && activePlatform && activeDensity && (
        <DesignSystemProvider
          density={activeDensity}
          scenario={activeContext}
          platform={activePlatform}
        >
          <SpacingWorkbench
            scenario={activeContext}
            platform={activePlatform}
            density={activeDensity}
            suggestedRamp={typoState?.suggestedRamp || docPayload?.ramp || []}
            customRamp={typoState?.customRamp || docPayload?.ramp || []}
            steps={typoState?.steps || docPayload?.steps || (docPayload?.ramp?.length || 0)}
            negativeSteps={typoState?.negativeSteps || docPayload?.negativeSteps || 0}
            ratio={typoState?.ratio || docPayload?.ratio || 1.25}
            fluidEnabled={typoState?.fluidEnabled}
            minViewport={typoState?.minViewport}
            maxViewport={typoState?.maxViewport}
            easing={typoState?.easing as any}
            rampMode={(typoState?.rampMode as any) || 'suggested'}
          />
        </DesignSystemProvider>
      )}
      {step === 'docs' && docPayload && (
        <DocumentationScreen
          context={docPayload.context}
            platform={docPayload.platform}
            density={docPayload.density || activeDensity || promptData?.density}
            ramp={docPayload.ramp}
            baseFontSize={docPayload.baseFontSize}
            steps={docPayload.steps}
            ratio={docPayload.ratio}
            negativeSteps={docPayload.negativeSteps}
            rawPrompt={docPayload.rawPrompt}
            onBack={()=> setStep('studio')}
            onRestart={()=> { setDocPayload(null); setPromptData(null); setStep('prompt'); }}
        />
      )}
      {showSpacingDemo && (
        <div style={{ position:'fixed', inset:0, background:'#ffffff', zIndex:9999, display:'flex', alignItems:'flex-start', justifyContent:'center', overflowY:'auto', padding:'40px 20px' }}>
          <div style={{ position:'relative', maxWidth:'1600px', width:'100%' }}>
            <button onClick={()=> setShowSpacingDemo(false)} style={{ position:'absolute', top:8, right:8, background:'#fff', border:'1px solid #cbd5e1', padding:'6px 10px', borderRadius:8, cursor:'pointer', fontSize:12 }}>Close</button>
            <SpacingDemo />
            <div style={{ fontSize:10, textAlign:'right', marginTop:12, opacity:0.6 }}>Dev Overlay • Toggle: Cmd+Option+S (macOS) / Ctrl+Alt+S (Win/Linux) • Fallback: ?spacing=1 or window.toggleSpacingDemo()</div>
          </div>
        </div>
      )}
    </FluentProvider>
  );
}

export default App;
