/**
 * StatusBar - Bottom status bar with file info, language, users
 */
import useStore from '../store/useStore';
import { getLanguageFromFileName, getLanguageIcon } from '../lib/languages';
import { FiGitBranch, FiAlertCircle, FiCheckCircle, FiUsers } from 'react-icons/fi';

export default function StatusBar() {
  const { activeFile, files, users, isConnected, typingUsers } = useStore();

  const file = activeFile ? files[activeFile] : null;
  const language = file?.language || (activeFile ? getLanguageFromFileName(activeFile) : 'plaintext');
  const langIcon = getLanguageIcon(language);
  const lineCount = file?.content?.split('\n').length ?? 0;
  const charCount = file?.content?.length ?? 0;
  const typingList = Object.values(typingUsers);

  return (
    <div style={{
      height: '26px', background: 'var(--bg-tertiary)',
      borderTop: '1px solid var(--border-color)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 12px', fontSize: '11px', color: 'var(--text-muted)',
      flexShrink: 0,
    }}>
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Connection status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {isConnected ? (
            <FiCheckCircle size={12} color="var(--success)" />
          ) : (
            <FiAlertCircle size={12} color="var(--danger)" />
          )}
          <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
        </div>

        {/* Users count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <FiUsers size={11} />
          <span>{users.length} user{users.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Typing indicator */}
        {typingList.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-primary)' }}>
            <span className="typing-indicator">
              <span /><span /><span />
            </span>
            <span>
              {typingList.length === 1
                ? `${typingList[0]} is typing...`
                : `${typingList.length} users typing...`
              }
            </span>
          </div>
        )}
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {activeFile && (
          <>
            <span>Ln {lineCount}, Ch {charCount}</span>
            <span>UTF-8</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>{langIcon}</span>
              <span style={{ textTransform: 'capitalize' }}>{language}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
