import { useState } from 'react';

const VoiceControlButton = ({ enabled, isListening, onToggle, onActivate, transcript, error }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div style={styles.container}>
      {/* Voice Mode Toggle */}
      <button
        style={{
          ...styles.toggleBtn,
          backgroundColor: enabled ? '#27ae60' : '#95a5a6'
        }}
        onClick={onToggle}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        aria-label="Sesli mod aç/kapat"
      >
        {enabled ? '🔊' : '🔇'}
      </button>

      {/* Microphone Button */}
      {enabled && (
        <button
          style={{
            ...styles.micBtn,
            backgroundColor: isListening ? '#e74c3c' : '#3498db'
          }}
          onClick={onActivate}
          disabled={!enabled}
          aria-label="Sesli komut ver"
        >
          {isListening ? '⏹️' : '🎤'}
        </button>
      )}

      {/* Transcript Display */}
      {(transcript || error || isListening) && (
        <div style={styles.transcriptBox}>
          {isListening && !transcript && (
            <p style={styles.listeningText}>🎤 Dinleniyor...</p>
          )}
          {transcript && (
            <p style={styles.transcriptText}>
              <strong>Algılanan:</strong> "{transcript}"
            </p>
          )}
          {error && (
            <p style={styles.errorText}>⚠️ {error}</p>
          )}
        </div>
      )}

      {/* Tooltip */}
      {showTooltip && !transcript && !error && (
        <div style={styles.tooltip}>
          <p style={styles.tooltipTitle}>Sesli Komutlar:</p>
          <ul style={styles.tooltipList}>
            <li>"yeni bildirim"</li>
            <li>"bildirim oluştur"</li>
            <li>"bildirimleri göster"</li>
            <li>"ana sayfaya git"</li>
            <li>"çıkış yap"</li>
          </ul>
          <p style={styles.tooltipHint}>💡 Mikrofona tıklayıp net bir şekilde söyleyin</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    bottom: '2rem',
    right: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    zIndex: 1000,
  },
  toggleBtn: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtn: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: 'pulse 1.5s infinite',
  },
  tooltip: {
    position: 'absolute',
    right: '80px',
    bottom: '0',
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    minWidth: '200px',
    maxWidth: '300px',
  },
  tooltipTitle: {
    margin: '0 0 0.5rem 0',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  tooltipList: {
    margin: 0,
    paddingLeft: '1.5rem',
    fontSize: '0.85rem',
    lineHeight: '1.6',
  },
  tooltipHint: {
    margin: '0.5rem 0 0 0',
    fontSize: '0.75rem',
    color: '#666',
    fontStyle: 'italic',
  },
  transcriptBox: {
    position: 'absolute',
    right: '80px',
    bottom: '0',
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    minWidth: '250px',
    maxWidth: '350px',
    border: '2px solid #3498db',
  },
  listeningText: {
    margin: 0,
    color: '#3498db',
    fontWeight: '600',
    animation: 'pulse 1.5s infinite',
  },
  transcriptText: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '0.9rem',
    wordWrap: 'break-word',
  },
  errorText: {
    margin: 0,
    color: '#e74c3c',
    fontSize: '0.85rem',
  },
};

export default VoiceControlButton;

