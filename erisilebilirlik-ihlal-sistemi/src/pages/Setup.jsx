import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { createUser } from '../services/db';
import ttsService from '../utils/tts';

const Setup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Demo kullanıcılar
  const DEMO_USERS = [
    {
      email: 'admin@demo.com',
      password: 'admin123',
      fullName: 'Ahmet Yönetici',
      phone: '05551111111',
      role: 'Admin'
    },
    {
      email: 'saha@demo.com',
      password: 'saha123',
      fullName: 'Mehmet Saha',
      phone: '05552222222',
      role: 'Staff'
    },
    {
      email: 'vatandas@demo.com',
      password: 'user123',
      fullName: 'Ayşe Vatandaş',
      phone: '05553333333',
      role: 'User'
    }
  ];

  // İhlal kategorileri
  const CATEGORIES = [
    {
      name: 'Kaldırım rampası önü park',
      description: 'Kaldırım rampası önüne yapılan park ihlali'
    },
    {
      name: 'Engelli rampasının kapatılması',
      description: 'Engelli rampasının erişime kapatılması'
    },
    {
      name: 'Engelli park alanına uygunsuz park',
      description: 'Engelli park alanına izinsiz park edilmesi'
    },
    {
      name: 'Yaya geçidi önü park',
      description: 'Yaya geçidi önüne park edilmesi'
    },
    {
      name: 'Kaldırım üstü park',
      description: 'Kaldırım üzerine araç park edilmesi'
    }
  ];

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString('tr-TR');
    setLogs(prev => [...prev, { message, type, timestamp }]);
  };

  const checkExistingCategories = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'violation_categories'));
      return querySnapshot.size;
    } catch (error) {
      return 0;
    }
  };

  const setupCategories = async () => {
    addLog('📦 İhlal kategorileri kuruluyor...', 'info');
    
    try {
      const existingCount = await checkExistingCategories();
      
      if (existingCount > 0) {
        addLog(`⚠️  ${existingCount} kategori zaten mevcut`, 'warning');
      }

      let addedCount = 0;
      for (const category of CATEGORIES) {
        try {
          await addDoc(collection(db, 'violation_categories'), category);
          addLog(`✅ ${category.name} eklendi`, 'success');
          addedCount++;
        } catch (error) {
          addLog(`❌ ${category.name} eklenemedi: ${error.message}`, 'error');
        }
        // Küçük bir bekleme
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      addLog(`🎉 ${addedCount} kategori başarıyla eklendi!`, 'success');
      return true;
    } catch (error) {
      addLog(`❌ Kategori ekleme hatası: ${error.message}`, 'error');
      return false;
    }
  };

  const setupUsers = async () => {
    addLog('👥 Demo kullanıcılar oluşturuluyor...', 'info');
    
    let successCount = 0;
    
    for (const userData of DEMO_USERS) {
      try {
        addLog(`📝 ${userData.email} oluşturuluyor...`, 'info');
        
        // Firebase Auth'da kullanıcı oluştur
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          userData.email,
          userData.password
        );
        
        const user = userCredential.user;
        addLog(`✅ Authentication'da oluşturuldu (${user.uid.substring(0, 8)}...)`, 'success');
        
        // Firestore'da user dokümanı oluştur
        await createUser({
          id: user.uid,
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          role: userData.role,
          isActive: true,
          ttsEnabled: false,
          voiceEnabled: false,
          preferredLanguage: 'tr',
          createdAt: new Date()
        });
        
        addLog(`✅ Firestore'da oluşturuldu - Role: ${userData.role}`, 'success');
        successCount++;
        
        // Kullanıcı oluşturduktan sonra çıkış yap
        await auth.signOut();
        
        // Biraz bekle
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
          addLog(`⚠️  ${userData.email} zaten mevcut`, 'warning');
        } else {
          addLog(`❌ ${userData.email} oluşturulamadı: ${error.message}`, 'error');
        }
      }
    }

    addLog(`🎉 ${successCount} kullanıcı başarıyla oluşturuldu!`, 'success');
    return successCount > 0;
  };

  const handleSetup = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);
    setLogs([]);

    try {
      addLog('🚀 Kurulum başlıyor...', 'info');
      addLog('─'.repeat(60), 'info');
      
      ttsService.speak('Kurulum başlıyor');

      // 1. Kategorileri ekle
      const categoriesSuccess = await setupCategories();
      
      addLog('─'.repeat(60), 'info');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 2. Kullanıcıları oluştur
      const usersSuccess = await setupUsers();

      addLog('─'.repeat(60), 'info');

      if (categoriesSuccess || usersSuccess) {
        addLog('✨ Kurulum tamamlandı!', 'success');
        addLog('', 'info');
        addLog('📋 GİRİŞ BİLGİLERİ:', 'success');
        addLog('─'.repeat(60), 'info');
        DEMO_USERS.forEach(user => {
          const icon = user.role === 'Admin' ? '👨‍💼' : user.role === 'Staff' ? '👷' : '👤';
          addLog(`${icon} ${user.role}: ${user.email} / ${user.password}`, 'success');
        });
        addLog('─'.repeat(60), 'info');
        
        setSuccess(true);
        ttsService.speak('Kurulum başarıyla tamamlandı. Giriş sayfasına yönlendiriliyorsunuz');
        
        // 3 saniye sonra login sayfasına yönlendir
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        throw new Error('Kurulum sırasında hatalar oluştu');
      }

    } catch (error) {
      console.error('Setup error:', error);
      setError(`Kurulum hatası: ${error.message}`);
      addLog(`❌ Kurulum başarısız: ${error.message}`, 'error');
      ttsService.speak('Kurulum başarısız oldu');
    } finally {
      setLoading(false);
    }
  };

  const getLogStyle = (type) => {
    const baseStyle = {
      padding: '0.5rem',
      marginBottom: '0.25rem',
      borderRadius: '4px',
      fontFamily: 'monospace',
      fontSize: '0.9rem',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word'
    };

    switch (type) {
      case 'success':
        return { ...baseStyle, backgroundColor: '#d4edda', color: '#155724' };
      case 'error':
        return { ...baseStyle, backgroundColor: '#f8d7da', color: '#721c24' };
      case 'warning':
        return { ...baseStyle, backgroundColor: '#fff3cd', color: '#856404' };
      default:
        return { ...baseStyle, backgroundColor: '#f8f9fa', color: '#495057' };
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🚀 Firebase Kurulum Asistanı</h1>
        <p style={styles.subtitle}>
          Demo kullanıcıları ve ihlal kategorilerini Firebase'e ekleyin
        </p>

        {!success && !loading && (
          <div style={styles.infoBox}>
            <h3 style={styles.infoTitle}>📋 Kurulacak Veriler:</h3>
            
            <div style={styles.section}>
              <h4>👥 Demo Kullanıcılar (3 adet):</h4>
              <ul style={styles.list}>
                <li>👨‍💼 Admin: admin@demo.com / admin123</li>
                <li>👷 Saha Görevlisi: saha@demo.com / saha123</li>
                <li>👤 Vatandaş: vatandas@demo.com / user123</li>
              </ul>
            </div>

            <div style={styles.section}>
              <h4>📦 İhlal Kategorileri (5 adet):</h4>
              <ul style={styles.list}>
                {CATEGORIES.map((cat, index) => (
                  <li key={index}>{cat.name}</li>
                ))}
              </ul>
            </div>

            <div style={styles.warning}>
              <strong>⚠️  Not:</strong> Kullanıcılar zaten mevcutsa hata vermez, sadece uyarı verir.
            </div>
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* Logs */}
        {logs.length > 0 && (
          <div style={styles.logsContainer}>
            <h3 style={styles.logsTitle}>📜 Kurulum Logları:</h3>
            <div style={styles.logsBox}>
              {logs.map((log, index) => (
                <div key={index} style={getLogStyle(log.type)}>
                  <span style={{ opacity: 0.7, marginRight: '0.5rem' }}>[{log.timestamp}]</span>
                  {log.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div style={styles.actions}>
          {!success && (
            <button
              onClick={handleSetup}
              disabled={loading}
              style={{
                ...styles.button,
                opacity: loading ? 0.6 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? '⏳ Kurulum yapılıyor...' : '🚀 Kurulumu Başlat'}
            </button>
          )}

          {success && (
            <div style={styles.successBox}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#155724' }}>
                ✅ Kurulum Başarıyla Tamamlandı!
              </h3>
              <p style={{ margin: '0 0 1rem 0' }}>
                3 saniye içinde giriş sayfasına yönlendirileceksiniz...
              </p>
              <button
                onClick={() => navigate('/login')}
                style={{...styles.button, backgroundColor: '#27ae60'}}
              >
                Hemen Giriş Sayfasına Git →
              </button>
            </div>
          )}

          {!loading && (
            <button
              onClick={() => navigate('/login')}
              style={styles.linkButton}
            >
              Giriş Sayfasına Dön
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#ecf0f1',
    padding: '2rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    padding: '2rem',
    width: '100%',
    maxWidth: '900px',
  },
  title: {
    margin: '0 0 0.5rem 0',
    fontSize: '2rem',
    color: '#2c3e50',
    textAlign: 'center',
  },
  subtitle: {
    margin: '0 0 2rem 0',
    color: '#7f8c8d',
    textAlign: 'center',
    fontSize: '1.1rem',
  },
  infoBox: {
    backgroundColor: '#e8f4f8',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
  },
  infoTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
  },
  section: {
    marginBottom: '1.5rem',
  },
  list: {
    margin: '0.5rem 0 0 0',
    paddingLeft: '1.5rem',
    lineHeight: '1.8',
    color: '#555',
  },
  warning: {
    backgroundColor: '#fff3cd',
    padding: '1rem',
    borderRadius: '4px',
    border: '1px solid #ffc107',
    color: '#856404',
    marginTop: '1rem',
  },
  error: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e74c3c',
  },
  logsContainer: {
    marginBottom: '2rem',
  },
  logsTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
  },
  logsBox: {
    maxHeight: '400px',
    overflowY: 'auto',
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #dee2e6',
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    alignItems: 'center',
  },
  button: {
    padding: '1rem 2rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
    width: '100%',
    maxWidth: '400px',
  },
  linkButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#3498db',
    border: '2px solid #3498db',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  successBox: {
    backgroundColor: '#d4edda',
    padding: '2rem',
    borderRadius: '8px',
    textAlign: 'center',
    width: '100%',
    border: '2px solid #28a745',
  },
};

export default Setup;

