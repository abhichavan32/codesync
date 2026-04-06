/**
 * UserPanel - Connected users sidebar panel
 */
import useStore from '../store/useStore';
import { FiUsers, FiStar, FiWifi, FiWifiOff } from 'react-icons/fi';

export default function UserPanel() {
  const { users, currentUser, typingUsers, isConnected } = useStore();

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)',
      width: '240px', flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 14px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FiUsers size={14} color="var(--accent-primary)" />
          <span style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Users ({users.length})
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {isConnected ? (
            <FiWifi size={13} color="var(--success)" />
          ) : (
            <FiWifiOff size={13} color="var(--danger)" />
          )}
        </div>
      </div>

      {/* User List */}
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
        {users.map((user) => {
          const isCurrentUser = user.id === currentUser?.id;
          const isTyping = typingUsers[user.id];
          const initials = user.username.slice(0, 2).toUpperCase();

          return (
            <div
              key={user.id}
              style={{
                padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '10px',
                transition: 'background 0.15s ease',
              }}
            >
              {/* Avatar */}
              <div className="user-avatar" style={{ background: user.color, position: 'relative' }}>
                {initials}
                <span
                  className={`status-dot online`}
                  style={{
                    position: 'absolute', bottom: '-1px', right: '-1px',
                    border: '2px solid var(--bg-secondary)',
                    width: '10px', height: '10px',
                  }}
                />
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  <span style={{
                    fontSize: '13px', fontWeight: '500',
                    color: 'var(--text-primary)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {user.username}
                  </span>
                  {isCurrentUser && (
                    <span style={{
                      fontSize: '10px', color: 'var(--accent-primary)',
                      fontWeight: '600', opacity: 0.8,
                    }}>
                      (you)
                    </span>
                  )}
                  {user.isHost && (
                    <FiStar size={12} color="var(--warning)" title="Session Host" />
                  )}
                </div>

                {isTyping && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    marginTop: '2px',
                  }}>
                    <span className="typing-indicator">
                      <span /><span /><span />
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      typing...
                    </span>
                  </div>
                )}
              </div>

              {/* Color indicator */}
              <div style={{
                width: '4px', height: '20px', borderRadius: '2px',
                background: user.color, opacity: 0.6,
              }} />
            </div>
          );
        })}

        {users.length === 0 && (
          <div style={{
            padding: '20px', textAlign: 'center',
            color: 'var(--text-muted)', fontSize: '13px',
          }}>
            No users connected
          </div>
        )}
      </div>

      {/* Connection Status */}
      <div style={{
        padding: '10px 14px', borderTop: '1px solid var(--border-color)',
        display: 'flex', alignItems: 'center', gap: '8px',
      }}>
        <span
          className={`status-dot ${isConnected ? 'online' : 'offline'}`}
        />
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {isConnected ? 'Connected via WebSocket' : 'Disconnected'}
        </span>
      </div>
    </div>
  );
}
