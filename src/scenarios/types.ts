import type { MutableRefObject } from 'react';

export interface ScenarioProps {
  context: string;
  density: string;
  width: number;
  minViewport: number;
  maxViewport: number;
  ratio?: number;
  spacingMap: { xs:number; sm:number; md:number; lg:number; xl:number };
  spacingTokens?: { id:string; value:number }[];
  language: string;
  isRTL: boolean;
  activeLocale: string;
  darkDoc: boolean;
  // Functions from parent
  resolveSize(role:string): number;
  resolveLineHeight(role:string, size:number): number;
  typographic(element: JSX.Element, size: number, lineHeight?: number, roleHint?: string): JSX.Element;
  safeText(key:string, ...a:any[]): string;
  tArray<T=string>(locale:string, key:string): T[];
  buildSpacingDynamics(args: { baseToken:number; estRatio:number; density:string }): { threadGap:number; itemGap:number; padX:number; padY:number };
  // Email specific
  emailSelectedIdx?: number;
  setEmailSelectedIdx?: (i:number)=>void;
  emailMobileView?: 'list'|'reading';
  setEmailMobileView?: (v:'list'|'reading')=>void;
  emailVeryNarrowRef?: MutableRefObject<boolean>;
  // Style classes from parent
  styles: Record<string,string>;
  // Debug / visualization flags
  debugSpacingOverlay?: boolean; // externally force spacing debug overlay (e.g., UI toggle)
  // Experimental semantic mapping overrides
  semanticMapping?: Record<string,string>; // logicalId -> semantic role
  onRemapRole?: (logicalId:string, newSemantic:string) => void;
  getSemanticSize?: (logicalId:string, fallbackSemantic:string) => { size:number; lineHeight:number; semantic:string };
}
