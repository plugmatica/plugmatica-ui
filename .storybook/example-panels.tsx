import * as React from "react";
import { useParameter } from "storybook/manager-api";
import { SyntaxHighlighter } from "storybook/internal/components";
import { ApiReference } from "./ApiReference";
type Source = { path: string; code: string };
type Api = {
  contracts: React.ComponentProps<typeof ApiReference>["contracts"];
};
const buttonStyle: React.CSSProperties = {
  padding: "6px 12px",
  border: "1px solid currentColor",
  borderRadius: 4,
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

function FullDemoSource({ source }: { source: Source }) {
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState(false);
  async function copy() {
    try {
      // Native highlighters may trim presentation whitespace. Copy the exact
      // raw Vite import, never the DOM or a formatted Storybook snippet.
      await navigator.clipboard.writeText(source.code);
      setCopied(true);
      setError(false);
    } catch {
      setCopied(false);
      setError(true);
    }
  }
  return (
    <section
      aria-label="Original demo source"
      style={{ padding: 16, minWidth: 0 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <strong>Original demo file</strong>
          <div style={{ overflowWrap: "anywhere", marginTop: 6 }}>
            <code>{source.path}</code>
          </div>
        </div>
        <button type="button" onClick={copy} style={buttonStyle}>
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <p style={{ opacity: 0.8 }}>
        Complete authored TSX file, including imports, fixtures, hooks and
        helpers.
      </p>
      {error && (
        <p role="status">
          Clipboard unavailable. Select and copy the displayed code.
        </p>
      )}
      <SyntaxHighlighter
        language="tsx"
        format={false}
        showLineNumbers
        bordered
        padded
        copyable={false}
      >
        {source.code}
      </SyntaxHighlighter>
    </section>
  );
}

export function ExampleCodePanel() {
  const source = useParameter<Source | undefined>(
    "plugmaticaExample",
    undefined,
  );
  return source ? (
    <FullDemoSource key={source.path + "\n" + source.code} source={source} />
  ) : (
    <p style={{ padding: 16 }}>
      Select an authored example to inspect its complete source file.
    </p>
  );
}

export function ExampleApiPanel() {
  const api = useParameter<Api | undefined>("plugmaticaApi", undefined);
  return (
    <div style={{ padding: 16, minWidth: 0 }}>
      {api?.contracts.length ? (
        <ApiReference contracts={api.contracts} />
      ) : (
        <p>Select a component story to view its API.</p>
      )}
    </div>
  );
}
