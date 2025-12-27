const StatusBadge = ({ status }) => {
  const statusConfig = {
    'Yeni': { color: '#3498db', bg: '#ebf5fb' },
    'İnceleniyor': { color: '#f39c12', bg: '#fef5e7' },
    'EkipYönlendirildi': { color: '#9b59b6', bg: '#f4ecf7' },
    'MüdahaleEdildi': { color: '#e67e22', bg: '#fdf2e9' },
    'Çözüldü': { color: '#27ae60', bg: '#eafaf1' },
    'Reddedildi': { color: '#e74c3c', bg: '#fadbd8' },
  };

  const config = statusConfig[status] || statusConfig['Yeni'];

  return (
    <span style={{
      ...styles.badge,
      color: config.color,
      backgroundColor: config.bg,
    }}>
      {status}
    </span>
  );
};

const styles = {
  badge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
    border: '1px solid currentColor',
  },
};

export default StatusBadge;

