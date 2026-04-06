/**
 * FileExplorer - File tree sidebar panel
 */
import { useState } from 'react';
import useStore from '../store/useStore';
import { getSocket } from '../lib/socket';
import { getLanguageFromFileName, getLanguageIcon } from '../lib/languages';
import {
  FiFile, FiFilePlus, FiTrash2, FiEdit3, FiCheck, FiX, FiFolder
} from 'react-icons/fi';

export default function FileExplorer() {
  const { files, activeFile, setActiveFile, addFile, removeFile, renameFile } = useStore();
  const [creating, setCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [renamingFile, setRenamingFile] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [hoveredFile, setHoveredFile] = useState(null);

  const fileList = Object.keys(files).sort();

  const handleCreateFile = () => {
    if (!newFileName.trim()) {
      setCreating(false);
      return;
    }

    const lang = getLanguageFromFileName(newFileName);
    const socket = getSocket();

    socket?.emit('file:create', { fileName: newFileName, language: lang }, (response) => {
      if (response.success) {
        addFile(newFileName, { content: '', language: lang });
        setActiveFile(newFileName);
      }
    });

    // Also add locally
    addFile(newFileName, { content: '', language: lang });
    setActiveFile(newFileName);
    setNewFileName('');
    setCreating(false);
  };

  const handleDeleteFile = (fileName) => {
    if (fileList.length <= 1) return; // Keep at least one file

    const socket = getSocket();
    socket?.emit('file:delete', { fileName }, (response) => {
      if (response.success) {
        removeFile(fileName);
        if (response.newActiveFile) setActiveFile(response.newActiveFile);
      }
    });

    removeFile(fileName);
    if (activeFile === fileName) {
      const remaining = fileList.filter(f => f !== fileName);
      if (remaining.length > 0) setActiveFile(remaining[0]);
    }
  };

  const handleRenameFile = (oldName) => {
    if (!renameValue.trim() || renameValue === oldName) {
      setRenamingFile(null);
      return;
    }

    const socket = getSocket();
    socket?.emit('file:rename', { oldName, newName: renameValue }, () => {});
    renameFile(oldName, renameValue);
    setRenamingFile(null);
    setRenameValue('');
  };

  const handleSwitchFile = (fileName) => {
    setActiveFile(fileName);
    const socket = getSocket();
    socket?.emit('file:switch', { fileName });
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 14px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FiFolder size={14} color="var(--accent-primary)" />
          <span style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Explorer
          </span>
        </div>
        <button
          className="btn-icon"
          onClick={() => setCreating(true)}
          style={{ width: '26px', height: '26px' }}
          title="New File"
        >
          <FiFilePlus size={14} />
        </button>
      </div>

      {/* File List */}
      <div style={{ flex: 1, overflow: 'auto', padding: '4px 0' }}>
        {fileList.map((fileName) => {
          const lang = files[fileName]?.language || getLanguageFromFileName(fileName);
          const icon = getLanguageIcon(lang);
          const isActive = fileName === activeFile;
          const isHovered = fileName === hoveredFile;

          if (renamingFile === fileName) {
            return (
              <div key={fileName} style={{
                padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '6px',
              }}>
                <input
                  className="input"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameFile(fileName);
                    if (e.key === 'Escape') setRenamingFile(null);
                  }}
                  autoFocus
                  style={{ padding: '4px 8px', fontSize: '13px' }}
                />
                <button className="btn-icon" onClick={() => handleRenameFile(fileName)} style={{ width: '22px', height: '22px' }}>
                  <FiCheck size={12} color="var(--success)" />
                </button>
                <button className="btn-icon" onClick={() => setRenamingFile(null)} style={{ width: '22px', height: '22px' }}>
                  <FiX size={12} />
                </button>
              </div>
            );
          }

          return (
            <div
              key={fileName}
              onClick={() => handleSwitchFile(fileName)}
              onMouseEnter={() => setHoveredFile(fileName)}
              onMouseLeave={() => setHoveredFile(null)}
              style={{
                padding: '6px 14px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer',
                background: isActive ? 'var(--bg-tertiary)' : isHovered ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span style={{ fontSize: '14px', flexShrink: 0 }}>{icon}</span>
                <span style={{
                  fontSize: '13px', fontFamily: 'var(--font-mono)',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {fileName}
                </span>
              </div>
              {isHovered && (
                <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                  <button
                    className="btn-icon"
                    onClick={(e) => { e.stopPropagation(); setRenamingFile(fileName); setRenameValue(fileName); }}
                    style={{ width: '22px', height: '22px' }}
                  >
                    <FiEdit3 size={11} />
                  </button>
                  {fileList.length > 1 && (
                    <button
                      className="btn-icon"
                      onClick={(e) => { e.stopPropagation(); handleDeleteFile(fileName); }}
                      style={{ width: '22px', height: '22px', color: 'var(--danger)' }}
                    >
                      <FiTrash2 size={11} />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* New File Input */}
        {creating && (
          <div style={{ padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiFile size={14} color="var(--text-muted)" />
            <input
              className="input"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFile();
                if (e.key === 'Escape') { setCreating(false); setNewFileName(''); }
              }}
              onBlur={handleCreateFile}
              placeholder="filename.ext"
              autoFocus
              style={{ padding: '4px 8px', fontSize: '13px', fontFamily: 'var(--font-mono)' }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
