import { Button, Input, Label, makeStyles, shorthands, Title2, Tooltip } from "@fluentui/react-components";
import { useState } from "react";

const useStyles = makeStyles({
  root: {
    ...shorthands.padding("32px"),
    maxWidth: "480px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  suggestion: {
    color: '#0078d4',
    fontWeight: 500,
    fontSize: '0.95em',
  },
});

export interface BaseParams {
  baseFontSize: number;
  steps: number;
  ratio: number;
}

export function BaseParameterSelector({
  platform,
  onNext,
  onBack,
  dir='ltr'
}: {
  platform: string;
  onNext: (params: BaseParams) => void;
  onBack: () => void;
  dir?: 'ltr' | 'rtl';
}) {
  // Smart suggestions (could be AI-driven in future)
  const smartBaseFont = platform === 'Mobile' ? 16 : 18;
  const smartSteps = 6;
  const smartRatio = 1.25;

  const [baseFontSize, setBaseFontSize] = useState(String(smartBaseFont));
  const [steps, setSteps] = useState(String(smartSteps));
  const [ratio, setRatio] = useState(String(smartRatio));

  const styles = useStyles();

  return (
    <div className={styles.root}>
      <Title2>Set Base Parameters</Title2>
      <Label htmlFor="baseFontSize">
        Base Font Size (px)
  <span className={styles.suggestion} style={{ [dir==='rtl'?'marginRight':'marginLeft']:8 }}>(Smart suggestion: {smartBaseFont})</span>
      </Label>
      <Input
        id="baseFontSize"
        type="number"
        min={10}
        max={32}
  value={baseFontSize}
  onChange={e => setBaseFontSize(e.target.value)}
      />
      <Label htmlFor="steps">
        Steps in Type Ramp
  <span className={styles.suggestion} style={{ [dir==='rtl'?'marginRight':'marginLeft']:8 }}>(Smart suggestion: {smartSteps})</span>
      </Label>
      <Input
        id="steps"
        type="number"
        min={3}
        max={10}
  value={steps}
  onChange={e => setSteps(e.target.value)}
      />
      <Label htmlFor="ratio">
        Ratio
        <Tooltip content="The multiplier between each step. Higher = more dramatic scale." relationship="label">
          <span className={styles.suggestion} style={{ [dir==='rtl'?'marginRight':'marginLeft']:8 }}>(Smart suggestion: {smartRatio})</span>
        </Tooltip>
      </Label>
      <Input
        id="ratio"
        type="number"
        min={1.1}
        max={2}
        step={0.01}
  value={ratio}
  onChange={e => setRatio(e.target.value)}
      />
      <div style={{ display: 'flex', gap: 16 }}>
        <Button onClick={onBack}>Back</Button>
  <Button appearance="primary" onClick={() => onNext({ baseFontSize: Number(baseFontSize), steps: Number(steps), ratio: Number(ratio) })}>
          Next
        </Button>
      </div>
    </div>
  );
}
