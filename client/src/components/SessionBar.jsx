/**
 * SessionBar - Top bar with session info, controls, and QR code
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import useStore from '../store/useStore';
import { disconnectSocket } from '../lib/socket';
import {
  FiCopy, FiCheck, FiLogOut, FiShare2, FiX, FiCode,
  FiLayout, FiUsers, FiFolder
} from 'react-icons/fi';

export default function SessionBar() {
  const navigate = useNavigate();
  const {
    sessionId, currentUser, users, isConnected,
    clearSession, sidebarOpen, toggleSidebar,
    showUserPanel, toggleUserPanel
  } = useStore();

  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const copySessionId = () => {
    if (sessionId) {
      navigator.clipboard.writeText(sessionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLeave = () => {
    disconnectSocket();
    clearSession();
    navigate('/');
  };

  const joinUrl = `${window.location.origin}/?join=${sessionId}`;

  return (
    <>
      <div style={{
        height: '48px', background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px', flexShrink: 0,
      }}>
        {/* Left side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Logo */}
          <div style={{
            width: '30px', height: '30px', borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(124, 58, 237, 0.25)',
          }}>
            <FiCode size={15} color="white" />
          </div>
          <span style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '-0.3px' }}>
            <span className="gradient-text">LiveCode</span><span style={{ color: 'var(--text-secondary)' }}>Sync</span>
          </span>

          <div style={{ width: '1px', height: '20px', background: 'var(--border-color)', margin: '0 4px' }} />

          {/* Toggle buttons */}
          <button
            className="btn-icon"
            onClick={toggleSidebar}
            title="Toggle File Explorer"
            style={{ color: sidebarOpen ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            <FiFolder size={15} />
          </button>
          <button
            className="btn-icon"
            onClick={toggleUserPanel}
            title="Toggle User Panel"
            style={{ color: showUserPanel ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            <FiUsers size={15} />
          </button>
        </div>

        {/* Center - Session Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Session badge */}
          <div
            onClick={copySessionId}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '5px 14px', background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)', borderRadius: '8px',
              cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            title="Click to copy session ID"
          >
            <span style={{
              fontSize: '13px', fontFamily: 'var(--font-mono)', fontWeight: '600',
              letterSpacing: '2px', color: 'var(--accent-primary)',
            }}>
              {sessionId}
            </span>
            {copied ? (
              <FiCheck size={13} color="var(--success)" />
            ) : (
              <FiCopy size={13} color="var(--text-muted)" />
            )}
          </div>

          {/* QR button */}
          <button
            className="btn-icon"
            onClick={() => setShowQR(!showQR)}
            title="Share via QR Code"
          >
            <FiShare2 size={15} />
          </button>

          {/* Connection dot */}
          <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* User avatars stack */}
          <div style={{ display: 'flex', marginRight: '8px' }}>
            {users.slice(0, 5).map((user, i) => (
              <div
                key={user.id}
                className="user-avatar tooltip"
                data-tooltip={user.username}
                style={{
                  background: user.color,
                  width: '28px', height: '28px', fontSize: '11px',
                  marginLeft: i > 0 ? '-8px' : '0',
                  border: '2px solid var(--bg-secondary)',
                  zIndex: users.length - i,
                }}
              >
                {user.username.slice(0, 2).toUpperCase()}
              </div>
            ))}
            {users.length > 5 && (
              <div className="user-avatar" style={{
                background: 'var(--bg-tertiary)', marginLeft: '-8px',
                width: '28px', height: '28px', fontSize: '10px',
                border: '2px solid var(--bg-secondary)', color: 'var(--text-secondary)',
              }}>
                +{users.length - 5}
              </div>
            )}
          </div>

          {/* Leave button */}
          <button className="btn-danger" onClick={handleLeave} style={{ padding: '6px 14px', fontSize: '12px' }}>
            <FiLogOut size={13} /> Leave
          </button>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)',
          }}
          onClick={() => setShowQR(false)}
        >
          <div
            className="glass animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: '32px', borderRadius: '20px', textAlign: 'center',
              maxWidth: '360px', width: '90%',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>Share Session</h3>
              <button className="btn-icon" onClick={() => setShowQR(false)}>
                <FiX size={18} />
              </button>
            </div>

            <div style={{
              background: 'white', padding: '20px', borderRadius: '16px',
              display: 'inline-block', marginBottom: '20px',
            }}>
              <QRCodeSVG value={joinUrl} size={200} level="H" />
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Scan this QR code or share the session ID
            </p>

            <div
              onClick={copySessionId}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                padding: '12px', background: 'var(--bg-primary)', borderRadius: '10px',
                cursor: 'pointer', border: '1px solid var(--border-color)',
              }}
            >
              <span style={{
                fontSize: '24px', fontFamily: 'var(--font-mono)', fontWeight: '700',
                letterSpacing: '4px', color: 'var(--accent-primary)',
              }}>
                {sessionId}
              </span>
              {copied ? <FiCheck size={18} color="var(--success)" /> : <FiCopy size={18} />}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
