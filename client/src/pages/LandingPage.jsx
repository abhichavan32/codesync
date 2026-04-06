/**
 * LandingPage - Create or Join a coding session
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { connectSocket } from '../lib/socket';
import useStore from '../store/useStore';
import {
  FiPlay, FiUsers, FiWifi, FiMonitor, FiZap,
  FiCopy, FiCheck, FiLock, FiGlobe, FiCode
} from 'react-icons/fi';

export default function LandingPage() {
  const navigate = useNavigate();
  const { setSession, setFiles, setActiveFile, setUsers, showNotification } = useStore();

  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [username, setUsername] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdSessionId, setCreatedSessionId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [requiresPassword, setRequiresPassword] = useState(false);

  const handleCreate = async () => {
    if (!username.trim()) {
      setError('Please enter a display name');
      return;
    }

    setLoading(true);
    setError('');

    const socket = connectSocket();

    // Wait for connection
    await new Promise((resolve, reject) => {
      if (socket.connected) return resolve();
      socket.once('connect', resolve);
      socket.once('connect_error', reject);
      setTimeout(() => reject(new Error('Connection timeout')), 5000);
    }).catch((err) => {
      setError('Failed to connect to server. Make sure the backend is running.');
      setLoading(false);
      throw err;
    });

    socket.emit('session:create', {
      username: username.trim(),
      password: usePassword ? password : null,
    }, (response) => {
      setLoading(false);
      if (response.success) {
        setSession(response.sessionId, response.user);
        setFiles(response.files);
        setActiveFile(response.activeFile);
        setUsers([response.user]);
        setCreatedSessionId(response.sessionId);
        showNotification('Session created successfully!', 'success');
        navigate(`/editor/${response.sessionId}`);
      } else {
        setError(response.error || 'Failed to create session');
      }
    });
  };

  const handleJoin = async () => {
    if (!username.trim()) {
      setError('Please enter a display name');
      return;
    }
    if (!sessionId.trim()) {
      setError('Please enter a session ID');
      return;
    }

    setLoading(true);
    setError('');

    const socket = connectSocket();

    await new Promise((resolve, reject) => {
      if (socket.connected) return resolve();
      socket.once('connect', resolve);
      socket.once('connect_error', reject);
      setTimeout(() => reject(new Error('Connection timeout')), 5000);
    }).catch((err) => {
      setError('Failed to connect to server. Make sure the backend is running.');
      setLoading(false);
      throw err;
    });

    socket.emit('session:join', {
      sessionId: sessionId.trim().toUpperCase(),
      username: username.trim(),
      password: password || null,
    }, (response) => {
      setLoading(false);
      if (response.success) {
        setSession(response.sessionId, response.user);
        setFiles(response.files);
        setActiveFile(response.activeFile);
        setUsers(response.users);
        showNotification('Joined session!', 'success');
        navigate(`/editor/${response.sessionId}`);
      } else {
        if (response.requiresPassword) {
          setRequiresPassword(true);
          setError('This session requires a password');
        } else {
          setError(response.error || 'Failed to join session');
        }
      }
    });
  };

  const copySessionId = () => {
    if (createdSessionId) {
      navigator.clipboard.writeText(createdSessionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="gradient-bg" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      {/* ── Animated Background Elements ── */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '10%', left: '10%', width: '400px', height: '400px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
          animation: 'float 6s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '15%', width: '300px', height: '300px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)',
          animation: 'float 8s ease-in-out infinite 1s',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%', width: '600px', height: '600px',
          transform: 'translate(-50%, -50%)', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.04) 0%, transparent 60%)',
        }} />
      </div>

      {/* ── Header ── */}
      <header style={{
        position: 'relative', zIndex: 10, padding: '20px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(124, 58, 237, 0.3)',
          }}>
            <FiCode size={20} color="white" />
          </div>
          <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px' }}>
            <span className="gradient-text">LiveCode</span>Sync
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className="badge badge-success">
            <span className="status-dot online" style={{ width: '6px', height: '6px', marginRight: '2px' }} />
            Online
          </span>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main style={{
        position: 'relative', zIndex: 10, flex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '0 20px 60px',
      }}>
        {!mode ? (
          /* ── Hero Section ── */
          <div className="animate-slide-up" style={{ textAlign: 'center', maxWidth: '720px' }}>
            <h1 style={{
              fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: '800',
              lineHeight: 1.1, marginBottom: '20px', letterSpacing: '-1.5px',
            }}>
              Code together,{' '}
              <span className="gradient-text">in real-time</span>
            </h1>
            <p style={{
              fontSize: '18px', color: 'var(--text-secondary)',
              lineHeight: 1.6, marginBottom: '48px', maxWidth: '520px', margin: '0 auto 48px',
            }}>
              Connect devices over WiFi and share your coding workspace instantly.
              Multi-cursor editing, file sync, and peer-to-peer communication.
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                onClick={() => setMode('create')}
                style={{ padding: '14px 36px', fontSize: '16px', borderRadius: '14px' }}
              >
                <FiPlay size={18} /> Create Session
              </button>
              <button
                className="btn-secondary"
                onClick={() => setMode('join')}
                style={{ padding: '14px 36px', fontSize: '16px', borderRadius: '14px' }}
              >
                <FiUsers size={18} /> Join Session
              </button>
            </div>

            {/* ── Feature Cards ── */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px', marginTop: '64px',
            }}>
              {[
                { icon: <FiZap size={22} />, title: 'Real-time Sync', desc: 'Instant code updates across all devices' },
                { icon: <FiWifi size={22} />, title: 'WiFi + P2P', desc: 'Connect via local network or WebRTC' },
                { icon: <FiMonitor size={22} />, title: 'VS Code Editor', desc: 'Monaco Editor with full syntax support' },
              ].map((f, i) => (
                <div key={i} className="card animate-fade-in" style={{
                  textAlign: 'center', padding: '28px 20px',
                  animationDelay: `${i * 100}ms`, animationFillMode: 'backwards',
                }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(99,102,241,0.15))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 14px', color: 'var(--accent-primary)',
                  }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>{f.title}</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── Session Form ── */
          <div className="animate-slide-up glass" style={{
            width: '100%', maxWidth: '440px', borderRadius: '20px', padding: '40px',
          }}>
            <button
              onClick={() => { setMode(null); setError(''); setRequiresPassword(false); }}
              style={{
                background: 'none', border: 'none', color: 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '14px', marginBottom: '20px',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}
            >
              ← Back
            </button>

            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
              {mode === 'create' ? '🚀 Create Session' : '🔗 Join Session'}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '28px' }}>
              {mode === 'create'
                ? 'Start a new collaborative coding workspace'
                : 'Enter a session code to join an existing workspace'
              }
            </p>

            {error && (
              <div style={{
                padding: '12px 16px', borderRadius: '10px', marginBottom: '20px',
                background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.3)',
                color: 'var(--danger)', fontSize: '13px',
              }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                  Display Name
                </label>
                <input
                  className="input"
                  type="text"
                  placeholder="Enter your name..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={20}
                  autoFocus
                />
              </div>

              {mode === 'join' && (
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                    Session ID
                  </label>
                  <input
                    className="input"
                    type="text"
                    placeholder="Enter 6-digit code..."
                    value={sessionId}
                    onChange={(e) => setSessionId(e.target.value.toUpperCase())}
                    maxLength={6}
                    style={{ fontFamily: 'var(--font-mono)', letterSpacing: '3px', fontSize: '18px', textAlign: 'center' }}
                  />
                </div>
              )}

              {mode === 'create' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    id="usePassword"
                    checked={usePassword}
                    onChange={(e) => setUsePassword(e.target.checked)}
                    style={{ accentColor: 'var(--accent-primary)' }}
                  />
                  <label htmlFor="usePassword" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <FiLock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Password-protect this session
                  </label>
                </div>
              )}

              {(usePassword || requiresPassword) && (
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                    Password
                  </label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Enter session password..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <button
                className="btn-primary"
                onClick={mode === 'create' ? handleCreate : handleJoin}
                disabled={loading}
                style={{ width: '100%', padding: '14px', fontSize: '15px', marginTop: '8px' }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="typing-indicator">
                      <span /><span /><span />
                    </span>
                    Connecting...
                  </span>
                ) : mode === 'create' ? (
                  <>
                    <FiPlay size={16} /> Create & Start Coding
                  </>
                ) : (
                  <>
                    <FiGlobe size={16} /> Join Session
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        position: 'relative', zIndex: 10, textAlign: 'center',
        padding: '20px', color: 'var(--text-muted)', fontSize: '12px',
      }}>
        LiveCodeSync — Real-time collaborative coding over WiFi & WebRTC
      </footer>
    </div>
  );
}
