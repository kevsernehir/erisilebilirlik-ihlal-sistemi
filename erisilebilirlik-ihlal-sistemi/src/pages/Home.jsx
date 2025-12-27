import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import ttsService from '../utils/tts';

const Home = () => {
  const { currentUser, userProfile, isAdmin, isStaff, isUser } = useAuth();

  useEffect(() => {
    if (userProfile) {
      ttsService.speak(`Hoş geldiniz ${userProfile.fullName}`);
    }
  }, [userProfile]);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role
  if (isAdmin) {
    return <Navigate to="/admin/reports" replace />;
  }
  
  if (isStaff) {
    return <Navigate to="/staff/tasks" replace />;
  }

  // User home page
  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>Hoş Geldiniz, {userProfile?.fullName}</h1>
          <p style={styles.heroText}>
            Erişilebilirlik İhlal Bildirim ve Takip Sistemi'ne hoş geldiniz.
            Bu sistem ile kaldırım, rampa, yaya geçidi ve diğer erişilebilirlik ihlallerini
            kolayca bildirebilir ve takip edebilirsiniz.
          </p>
        </div>

        <div style={styles.cardsGrid}>
          <Link to="/user/reports/new" style={styles.card}>
            <div style={styles.cardIcon}>➕</div>
            <h3 style={styles.cardTitle}>Yeni Bildirim</h3>
            <p style={styles.cardText}>
              Karşılaştığınız erişilebilirlik ihlalini fotoğraf ve adres bilgisiyle bildirin.
            </p>
            <div style={styles.cardButton}>Bildirim Oluştur →</div>
          </Link>

          <Link to="/user/reports" style={styles.card}>
            <div style={styles.cardIcon}>📋</div>
            <h3 style={styles.cardTitle}>Bildirimlerim</h3>
            <p style={styles.cardText}>
              Daha önce oluşturduğunuz bildirimleri görüntüleyin ve durumlarını takip edin.
            </p>
            <div style={styles.cardButton}>Bildirimleri Gör →</div>
          </Link>
        </div>

        <div style={styles.infoSection}>
          <h2 style={styles.infoTitle}>Nasıl Çalışır?</h2>
          <div style={styles.stepsGrid}>
            <div style={styles.step}>
              <div style={styles.stepNumber}>1</div>
              <h4 style={styles.stepTitle}>Bildirin</h4>
              <p style={styles.stepText}>
                İhlali fotoğraf ve adres bilgisiyle sisteme bildirin.
              </p>
            </div>
            
            <div style={styles.step}>
              <div style={styles.stepNumber}>2</div>
              <h4 style={styles.stepTitle}>İnceleme</h4>
              <p style={styles.stepText}>
                Belediye yetkilisi bildirimi inceler ve saha ekibine atar.
              </p>
            </div>
            
            <div style={styles.step}>
              <div style={styles.stepNumber}>3</div>
              <h4 style={styles.stepTitle}>Müdahale</h4>
              <p style={styles.stepText}>
                Saha ekibi sahaya gider ve gerekli müdahaleyi yapar.
              </p>
            </div>
            
            <div style={styles.step}>
              <div style={styles.stepNumber}>4</div>
              <h4 style={styles.stepTitle}>Çözüm</h4>
              <p style={styles.stepText}>
                İhlal giderilir ve size bildirim yapılır. Hizmeti değerlendirebilirsiniz.
              </p>
            </div>
          </div>
        </div>

        <div style={styles.featuresSection}>
          <h2 style={styles.infoTitle}>Özellikler</h2>
          <ul style={styles.featuresList}>
            <li style={styles.featureItem}>
              🗣️ <strong>Sesli Komut Desteği:</strong> Türkçe sesli komutlarla sistemi kullanabilirsiniz
            </li>
            <li style={styles.featureItem}>
              🔊 <strong>Sesli Geri Bildirim:</strong> Sistem size sesli geri bildirimler verir
            </li>
            <li style={styles.featureItem}>
              📱 <strong>Mobil Uyumlu:</strong> Tüm cihazlardan kolayca erişebilirsiniz
            </li>
            <li style={styles.featureItem}>
              📸 <strong>Fotoğraf Desteği:</strong> İhlal fotoğraflarını yükleyebilirsiniz
            </li>
            <li style={styles.featureItem}>
              🔔 <strong>Durum Takibi:</strong> Bildiriminizin durumunu anlık olarak takip edebilirsiniz
            </li>
            <li style={styles.featureItem}>
              ⭐ <strong>Değerlendirme:</strong> Çözüm sonrası hizmeti değerlendirebilirsiniz
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  hero: {
    backgroundColor: 'white',
    padding: '3rem 2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center',
    marginBottom: '3rem',
  },
  heroTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '2.5rem',
  },
  heroText: {
    margin: 0,
    color: '#555',
    fontSize: '1.1rem',
    lineHeight: '1.6',
    maxWidth: '800px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
    marginBottom: '3rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
  },
  cardIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.5rem',
  },
  cardText: {
    margin: '0 0 1.5rem 0',
    color: '#7f8c8d',
    lineHeight: '1.5',
    flex: 1,
  },
  cardButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    borderRadius: '4px',
    textAlign: 'center',
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  infoTitle: {
    margin: '0 0 2rem 0',
    color: '#2c3e50',
    fontSize: '2rem',
    textAlign: 'center',
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
  },
  step: {
    textAlign: 'center',
  },
  stepNumber: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: '#3498db',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    fontWeight: 'bold',
    margin: '0 auto 1rem auto',
  },
  stepTitle: {
    margin: '0 0 0.5rem 0',
    color: '#2c3e50',
    fontSize: '1.2rem',
  },
  stepText: {
    margin: 0,
    color: '#7f8c8d',
    lineHeight: '1.5',
  },
  featuresSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  featuresList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  featureItem: {
    padding: '1rem',
    marginBottom: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    color: '#555',
    lineHeight: '1.6',
    fontSize: '1rem',
  },
};

export default Home;

