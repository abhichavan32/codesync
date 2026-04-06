/**
 * EditorPage - Main coding workspace
 * Combines the editor, file explorer, user panel, and session bar
 */
import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { getSocket, connectSocket } from '../lib/socket';
import CodeEditor from '../components/CodeEditor';
import FileExplorer from '../components/FileExplorer';
import UserPanel from '../components/UserPanel';
import SessionBar from '../components/SessionBar';
import StatusBar from '../components/StatusBar';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    sessionId, setConnected, addUser, removeUser,
    updateFileContent, setCursor, removeCursor,
    addFile, removeFile, renameFile, setActiveFile,
    showNotification, setUserTyping, sidebarOpen, showUserPanel,
  } = useStore();

  // ── Redirect if no session ────────────────────────────────
  useEffect(() => {
    if (!sessionId) {
      navigate('/');
    }
  }, [sessionId, navigate]);

  // ── Setup socket event listeners ──────────────────────────
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Connection events
    const onConnect = () => {
      setConnected(true);
      showNotification('Connected to server', 'success');
    };

    const onDisconnect = () => {
      setConnected(false);
      showNotification('Disconnected from server', 'warning');
    };

    // User events
    const onUserJoined = (user) => {
      addUser(user);
      showNotification(`${user.username} joined the session`, 'info');
    };

    const onUserLeft = ({ id, username }) => {
      removeUser(id);
      removeCursor(id);
      showNotification(`${username} left the session`, 'warning');
    };

    const onUserTyping = ({ userId, username, isTyping }) => {
      setUserTyping(userId, username, isTyping);
    };

    // Cursor events
    const onCursorUpdate = (cursorData) => {
      setCursor(cursorData.userId, cursorData);
    };

    // File events
    const onFileCreated = ({ fileName, language }) => {
      addFile(fileName, { content: '', language });
    };

    const onFileDeleted = ({ fileName, newActiveFile }) => {
      removeFile(fileName);
      if (newActiveFile) setActiveFile(newActiveFile);
    };

    const onFileRenamed = ({ oldName, newName }) => {
      renameFile(oldName, newName);
    };

    const onFileSwitched = ({ fileName }) => {
      // Optional: auto-follow the host's active file
      // setActiveFile(fileName);
    };

    const onHostTransferred = () => {
      showNotification('You are now the session host!', 'info');
    };

    // Register listeners
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('user:joined', onUserJoined);
    socket.on('user:left', onUserLeft);
    socket.on('user:typing', onUserTyping);
    socket.on('cursor:update', onCursorUpdate);
    socket.on('file:created', onFileCreated);
    socket.on('file:deleted', onFileDeleted);
    socket.on('file:renamed', onFileRenamed);
    socket.on('file:switched', onFileSwitched);
    socket.on('session:host-transferred', onHostTransferred);

    // Set initial connection state
    setConnected(socket.connected);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('user:joined', onUserJoined);
      socket.off('user:left', onUserLeft);
      socket.off('user:typing', onUserTyping);
      socket.off('cursor:update', onCursorUpdate);
      socket.off('file:created', onFileCreated);
      socket.off('file:deleted', onFileDeleted);
      socket.off('file:renamed', onFileRenamed);
      socket.off('file:switched', onFileSwitched);
      socket.off('session:host-transferred', onHostTransferred);
    };
  }, []);

  if (!sessionId) {
    return null;
  }

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      background: 'var(--bg-primary)',
    }}>
      {/* Top bar */}
      <SessionBar />

      {/* Main workspace */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* File Explorer */}
        {sidebarOpen && (
          <div style={{
            width: '220px', flexShrink: 0,
            animation: 'fadeIn 0.2s ease-out',
          }}>
            <FileExplorer />
          </div>
        )}

        {/* Editor Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tab bar */}
          <TabBar />
          {/* Editor */}
          <CodeEditor />
        </div>

        {/* User Panel */}
        {showUserPanel && <UserPanel />}
      </div>

      {/* Status bar */}
      <StatusBar />
    </div>
  );
}

/**
 * TabBar - File tabs above the editor
 */
function TabBar() {
  const { files, activeFile, setActiveFile } = useStore();
  const fileList = Object.keys(files);

  if (fileList.length <= 1) return null;

  const langIcons = {
    javascript: '🟨', typescript: '🔷', python: '🐍', cpp: '⚙️',
    java: '☕', html: '🌐', css: '🎨', json: '📋', markdown: '📝',
    plaintext: '📄',
  };
  const getIcon = (lang) => langIcons[lang] || '📄';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      overflow: 'auto', flexShrink: 0,
    }}>
      {fileList.map((fileName) => {
        const isActive = fileName === activeFile;
        const lang = files[fileName]?.language || 'plaintext';
        const icon = getIcon(lang);

        return (
          <button
            key={fileName}
            onClick={() => {
              setActiveFile(fileName);
              const socket = getSocket();
              socket?.emit('file:switch', { fileName });
            }}
            style={{
              padding: '8px 16px',
              background: isActive ? 'var(--bg-primary)' : 'transparent',
              border: 'none',
              borderBottom: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontSize: '13px' }}>{icon}</span>
            {fileName}
          </button>
        );
      })}
    </div>
  );
}
