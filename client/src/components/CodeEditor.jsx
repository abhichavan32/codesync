/**
 * CodeEditor - Monaco Editor wrapper with real-time sync
 */
import { useRef, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import useStore from '../store/useStore';
import { getSocket } from '../lib/socket';

// Debounce utility
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export default function CodeEditor() {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const isRemoteChange = useRef(false);
  const decorationsRef = useRef([]);

  const { files, activeFile, updateFileContent, cursors, currentUser } = useStore();

  const file = activeFile ? files[activeFile] : null;
  const content = file?.content ?? '';
  const language = file?.language ?? 'plaintext';

  // ── Handle editor mount ───────────────────────────────────
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Set editor theme
    monaco.editor.defineTheme('livecode-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A737D', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'FF79C6' },
        { token: 'string', foreground: 'A5D6FF' },
        { token: 'number', foreground: 'FFA657' },
        { token: 'type', foreground: '7EE787' },
        { token: 'function', foreground: 'D2A8FF' },
        { token: 'variable', foreground: 'FFA657' },
        { token: 'operator', foreground: 'FF79C6' },
      ],
      colors: {
        'editor.background': '#0d1117',
        'editor.foreground': '#e6edf3',
        'editor.lineHighlightBackground': '#161b2299',
        'editor.selectionBackground': '#3392FF44',
        'editor.inactiveSelectionBackground': '#3392FF22',
        'editorCursor.foreground': '#58A6FF',
        'editorLineNumber.foreground': '#6e7681',
        'editorLineNumber.activeForeground': '#e6edf3',
        'editor.selectionHighlightBackground': '#3392FF22',
        'editorIndentGuide.background': '#21262d',
        'editorIndentGuide.activeBackground': '#30363d',
        'editorBracketMatch.background': '#3392FF33',
        'editorBracketMatch.border': '#3392FF55',
        'editorGutter.background': '#0d1117',
        'scrollbar.shadow': '#00000000',
        'editorOverviewRuler.border': '#00000000',
        'minimap.background': '#0d1117',
      },
    });
    monaco.editor.setTheme('livecode-dark');

    // Cursor position tracking
    editor.onDidChangeCursorPosition(
      debounce((e) => {
        const socket = getSocket();
        if (socket?.connected && activeFile) {
          socket.emit('cursor:update', {
            fileName: activeFile,
            position: {
              lineNumber: e.position.lineNumber,
              column: e.position.column,
            },
          });
        }
      }, 50)
    );
  };

  // ── Handle local code changes ─────────────────────────────
  const handleEditorChange = useCallback((value, event) => {
    if (isRemoteChange.current) return;

    if (activeFile && value !== undefined) {
      updateFileContent(activeFile, value);

      const socket = getSocket();
      if (socket?.connected) {
        socket.emit('code:change', {
          fileName: activeFile,
          changes: null, // sending full content for simplicity
          fullContent: value,
        });

        // Typing indicator
        socket.emit('user:typing', { isTyping: true });
        clearTimeout(handleEditorChange._typingTimeout);
        handleEditorChange._typingTimeout = setTimeout(() => {
          socket.emit('user:typing', { isTyping: false });
        }, 1500);
      }
    }
  }, [activeFile, updateFileContent]);

  // ── Listen for remote code changes ────────────────────────
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleRemoteChange = ({ fileName, fullContent, userId }) => {
      if (fileName === activeFile && editorRef.current) {
        isRemoteChange.current = true;

        const editor = editorRef.current;
        const currentPosition = editor.getPosition();
        const currentSelections = editor.getSelections();

        // Use executeEdits to preserve undo stack
        const model = editor.getModel();
        if (model) {
          const fullRange = model.getFullModelRange();
          editor.executeEdits('remote', [{
            range: fullRange,
            text: fullContent,
            forceMoveMarkers: true,
          }]);

          // Restore cursor position
          if (currentPosition) {
            editor.setPosition(currentPosition);
          }
          if (currentSelections) {
            editor.setSelections(currentSelections);
          }
        }

        updateFileContent(fileName, fullContent);
        isRemoteChange.current = false;
      } else if (fileName !== activeFile) {
        // Update in store even if not the active file
        updateFileContent(fileName, fullContent);
      }
    };

    socket.on('code:change', handleRemoteChange);
    return () => socket.off('code:change', handleRemoteChange);
  }, [activeFile, updateFileContent]);

  // ── Render remote cursors ─────────────────────────────────
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const newDecorations = [];

    for (const [userId, cursor] of Object.entries(cursors)) {
      if (userId === currentUser?.id) continue;
      if (cursor.fileName !== activeFile) continue;

      const { position, color, username } = cursor;
      if (!position) continue;

      // Cursor line decoration
      newDecorations.push({
        range: new monaco.Range(
          position.lineNumber, position.column,
          position.lineNumber, position.column
        ),
        options: {
          className: `remote-cursor`,
          stickiness: 1,
          beforeContentClassName: `remote-cursor-label`,
          hoverMessage: { value: username },
          overviewRuler: {
            color: color,
            position: 1,
          },
          after: {
            content: ' ',
            inlineClassName: 'remote-cursor',
          },
        },
      });
    }

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      newDecorations
    );
  }, [cursors, activeFile, currentUser]);

  if (!activeFile) {
    return (
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '16px', color: 'var(--text-muted)',
      }}>
        <div style={{ fontSize: '48px', opacity: 0.3 }}>📝</div>
        <p style={{ fontSize: '16px' }}>Select or create a file to start coding</p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, position: 'relative' }}>
      <Editor
        height="100%"
        language={language}
        value={content}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        loading={
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '100%', color: 'var(--text-muted)',
          }}>
            <span className="typing-indicator" style={{ marginRight: '10px' }}>
              <span /><span /><span />
            </span>
            Loading editor...
          </div>
        }
        options={{
          fontSize: 14,
          fontFamily: 'var(--font-mono)',
          fontLigatures: true,
          lineHeight: 22,
          minimap: { enabled: true, maxColumn: 80 },
          scrollBeyondLastLine: false,
          padding: { top: 16, bottom: 16 },
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          renderWhitespace: 'selection',
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          wordWrap: 'off',
          automaticLayout: true,
          suggest: { showMethods: true, showFunctions: true },
          tabSize: 2,
          insertSpaces: true,
          folding: true,
          links: true,
          contextmenu: true,
          mouseWheelZoom: true,
        }}
      />
    </div>
  );
}
