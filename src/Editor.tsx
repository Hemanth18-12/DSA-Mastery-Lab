import { useTheme } from './theme';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import 'monaco-editor/languages/definitions/javascript/register.js';
self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });
export default function CodeEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { resolved } = useTheme();
  return (
    <Editor
      height="330px"
      language="javascript"
      theme={resolved === 'dark' ? 'vs-dark' : 'light'}
      value={value}
      onChange={(v) => onChange(v ?? '')}
      loading={<p>Loading the code editor…</p>}
      options={{
        fontSize: 14,
        fontFamily: 'JetBrains Mono, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 18 },
        tabSize: 2,
        automaticLayout: true,
        wordWrap: 'on',
        accessibilitySupport: 'on',
        ariaLabel: 'JavaScript coding challenge editor',
      }}
    />
  );
}
