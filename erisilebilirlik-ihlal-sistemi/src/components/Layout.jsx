import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { VoiceControlProvider, useVoiceControlContext } from '../contexts/VoiceControlContext';
import { logoutUser } from '../services/auth';
import VoiceControlButton from './VoiceControlButton';
import ttsService from '../utils/tts';

const LayoutContent = ({ children, voiceEnabled, setVoiceEnabled }) => {
  const { currentUser, userProfile, isAdmin, isStaff, isUser } = useAuth();
  const { startListening, isListening, isSupported, transcript, error, registerCommandHandler } = useVoiceControlContext();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      ttsService.speak('Çıkış yapılıyor').catch(() => {}); // Don't wait for TTS
      await logoutUser();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleVoice = () => {
    const newState = !voiceEnabled;
    console.log('🔄 Layout: Sesli mod toggle edildi:', voiceEnabled, '->', newState);
    setVoiceEnabled(newState);
    
    // Don't await - fire and forget
    if (newState) {
      ttsService.speak('Sesli mod açıldı').catch(() => {});
    } else {
      ttsService.speak('Sesli mod kapatıldı').catch(() => {});
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <Link to="/" style={styles.logo}>
            <h1 style={styles.logoText}>Erişilebilirlik İhlal Sistemi</h1>
          </Link>

          {/* Desktop Menu */}
          <nav style={styles.desktopNav}>
            {currentUser && (
              <>
                {isUser && (
                  <>
                    <Link to="/user/reports" style={styles.navLink}>Bildirimlerim</Link>
                    <Link to="/user/reports/new" style={styles.navLinkPrimary}>Yeni Bildirim</Link>
                  </>
                )}
                
                {isAdmin && (
                  <>
                    <Link to="/admin/reports" style={styles.navLink}>Tüm Bildirimler</Link>
                    <Link to="/admin/staff" style={styles.navLink}>Personel Yönetimi</Link>
                    <Link to="/admin/analytics" style={styles.navLink}>Raporlar</Link>
                  </>
                )}
                
                {isStaff && (
                  <Link to="/staff/tasks" style={styles.navLink}>Görevlerim</Link>
                )}

                <div style={styles.userInfo}>
                  <span style={styles.userName}>{userProfile?.fullName}</span>
                  <span style={styles.userRole}>({userProfile?.role})</span>
                </div>

                <button onClick={handleLogout} style={styles.logoutBtn}>
                  Çıkış
                </button>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            style={styles.mobileMenuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            ☰
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && currentUser && (
          <nav style={styles.mobileNav}>
            {isUser && (
              <>
                <Link to="/user/reports" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                  Bildirimlerim
                </Link>
                <Link to="/user/reports/new" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                  Yeni Bildirim
                </Link>
              </>
            )}
            
            {isAdmin && (
              <>
                <Link to="/admin/reports" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                  Tüm Bildirimler
                </Link>
                <Link to="/admin/staff" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                  Personel Yönetimi
                </Link>
                <Link to="/admin/analytics" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                  Raporlar
                </Link>
              </>
            )}
            
            {isStaff && (
              <Link to="/staff/tasks" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>
                Görevlerim
              </Link>
            )}

            <div style={styles.mobileUserInfo}>
              <span>{userProfile?.fullName} ({userProfile?.role})</span>
            </div>

            <button onClick={handleLogout} style={styles.mobileLogoutBtn}>
              Çıkış
            </button>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        {children}
      </main>

      {/* Voice Control Button */}
      {currentUser && isSupported && (
        <VoiceControlButton
          enabled={voiceEnabled}
          isListening={isListening}
          onToggle={toggleVoice}
          onActivate={startListening}
          transcript={transcript}
          error={error}
        />
      )}

      {/* Footer */}
      <footer style={styles.footer}>
        <p>&copy; 2024 Erişilebilirlik İhlal Bildirim Sistemi. Tüm hakları saklıdır.</p>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2c3e50',
    color: 'white',
    padding: '1rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    textDecoration: 'none',
    color: 'white',
  },
  logoText: {
    margin: 0,
    fontSize: '1.5rem',
  },
  desktopNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.2s',
  },
  navLinkPrimary: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    backgroundColor: '#27ae60',
    transition: 'background-color 0.2s',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    marginLeft: '1rem',
  },
  userName: {
    fontWeight: 'bold',
  },
  userRole: {
    fontSize: '0.85rem',
    opacity: 0.8,
  },
  logoutBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  mobileMenuBtn: {
    display: 'none',
    fontSize: '1.5rem',
    background: 'none',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
  },
  mobileNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginTop: '1rem',
    padding: '1rem 0',
  },
  mobileNavLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.75rem 1rem',
    borderRadius: '4px',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  mobileUserInfo: {
    padding: '0.75rem 1rem',
    borderTop: '1px solid rgba(255,255,255,0.2)',
    marginTop: '0.5rem',
  },
  mobileLogoutBtn: {
    padding: '0.75rem 1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  main: {
    flex: 1,
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  footer: {
    backgroundColor: '#34495e',
    color: 'white',
    textAlign: 'center',
    padding: '1rem',
    marginTop: 'auto',
  },
};

// Responsive styles
const mediaQuery = window.matchMedia('(max-width: 768px)');
if (mediaQuery.matches) {
  styles.logoText.fontSize = '1.2rem';
  styles.desktopNav.display = 'none';
  styles.mobileMenuBtn.display = 'block';
}

// Layout Wrapper with VoiceControlProvider
const Layout = ({ children }) => {
  const { userProfile } = useAuth();
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const initializedRef = useRef(false);
  const manuallyChangedRef = useRef(false);
  
  // Kullanıcı profili yüklendiğinde, ttsEnabled değerine göre sesli modu otomatik aç (sadece ilk yüklemede)
  useEffect(() => {
    if (userProfile && !initializedRef.current && !manuallyChangedRef.current) {
      if (userProfile.ttsEnabled || userProfile.voiceEnabled) {
        console.log('🎤 Kullanıcının ttsEnabled değeri true, sesli mod otomatik açılıyor');
        setVoiceEnabled(true);
        // Otomatik açıldığında mesaj verme - kullanıcı zaten Home sayfasında "Hoş geldiniz" mesajını duyacak
      }
      initializedRef.current = true;
    }
  }, [userProfile]);
  
  // Kullanıcı manuel olarak değiştirdiğinde (buton ile), flag'i işaretle
  const handleVoiceToggle = (newValue) => {
    console.log('🔄 handleVoiceToggle çağrıldı:', newValue);
    manuallyChangedRef.current = true;
    setVoiceEnabled(newValue);
  };
  
  console.log('🎨 Layout render - voiceEnabled:', voiceEnabled, 'userProfile:', userProfile?.fullName, 'ttsEnabled:', userProfile?.ttsEnabled);
  
  return (
    <VoiceControlProvider enabled={voiceEnabled}>
      <LayoutContent voiceEnabled={voiceEnabled} setVoiceEnabled={handleVoiceToggle}>
        {children}
      </LayoutContent>
    </VoiceControlProvider>
  );
};

export default Layout;

