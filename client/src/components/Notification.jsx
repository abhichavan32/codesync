/**
 * Notification - Toast notification component
 */
import useStore from '../store/useStore';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle } from 'react-icons/fi';

const ICONS = {
  success: <FiCheckCircle size={16} />,
  error: <FiAlertCircle size={16} />,
  warning: <FiAlertTriangle size={16} />,
  info: <FiInfo size={16} />,
};

const COLORS = {
  success: { bg: 'rgba(63, 185, 80, 0.12)', border: 'rgba(63, 185, 80, 0.3)', text: 'var(--success)' },
  error: { bg: 'rgba(248, 81, 73, 0.12)', border: 'rgba(248, 81, 73, 0.3)', text: 'var(--danger)' },
  warning: { bg: 'rgba(210, 153, 34, 0.12)', border: 'rgba(210, 153, 34, 0.3)', text: 'var(--warning)' },
  info: { bg: 'rgba(88, 166, 255, 0.12)', border: 'rgba(88, 166, 255, 0.3)', text: 'var(--info)' },
};

export default function Notification() {
  const notification = useStore((s) => s.notification);

  if (!notification) return null;

  const { message, type } = notification;
  const colors = COLORS[type] || COLORS.info;
  const icon = ICONS[type] || ICONS.info;

  return (
    <div className="animate-slide-up" style={{
      position: 'fixed', top: '16px', right: '16px', zIndex: 2000,
      padding: '12px 18px', borderRadius: '12px',
      background: colors.bg, border: `1px solid ${colors.border}`,
      backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', gap: '10px',
      minWidth: '240px', maxWidth: '400px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    }}>
      <span style={{ color: colors.text, flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: '13px', color: 'var(--text-primary)', flex: 1 }}>{message}</span>
    </div>
  );
}
