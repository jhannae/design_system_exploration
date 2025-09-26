import { Button, Dropdown, Option, makeStyles, shorthands, Title1 } from "@fluentui/react-components";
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
});

const scenarios = [
  'Dashboard',
  'Chat',
  'Spreadsheet',
  'Word Processing',
  'Code Editor',
  'Email Client',
  'Kanban Board',
  'Marketing Landing'
];

const platforms = [
  "Web/Desktop",
  "Tablet",
  "Mobile",
  "Custom..."
];

export function ContextSelector({ onNext }: { onNext: (context: string, platform: string) => void }) {
  const styles = useStyles();
  const [context, setContext] = useState("");
  const [platform, setPlatform] = useState("");

  return (
    <div className={styles.root}>
      <Title1>Start a New Type Ramp</Title1>
      <Dropdown
        placeholder="Select a product scenario"
        value={context}
        onOptionSelect={(_, data) => setContext(data.optionText || "")}
      >
        {scenarios.map((s) => (
          <Option key={s}>{s}</Option>
        ))}
      </Dropdown>
      <Dropdown
        placeholder="Select a platform"
        value={platform}
        onOptionSelect={(_, data) => setPlatform(data.optionText || "")}
      >
        {platforms.map((p) => (
          <Option key={p}>{p}</Option>
        ))}
      </Dropdown>
      <Button
        appearance="primary"
        disabled={!context || !platform}
        onClick={() => onNext(context, platform)}
      >
        Next
      </Button>
    </div>
  );
}
