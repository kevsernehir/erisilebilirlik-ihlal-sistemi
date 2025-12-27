import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useVoiceControlContext } from '../../contexts/VoiceControlContext';
import { getReportsByUser, getViolationCategories } from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

// İçerik komponenti - VoiceControlProvider içinde kullanılacak
const UserReportsContent = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { registerCommandHandler } = useVoiceControlContext();
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasAnnouncedRef = useRef(false);

  useEffect(() => {
    loadData();
    // Sadece bir kere sesli bildirim yap (StrictMode için)
    if (!hasAnnouncedRef.current) {
      hasAnnouncedRef.current = true;
      ttsService.speak('Bildirimleriniz sayfasındasınız').catch(() => {});
    }
  }, []);

  // Sesli komutları kaydet
  useEffect(() => {
    if (reports.length === 0 || categories.length === 0) return;

    const cleanup = registerCommandHandler(({ type, command }) => {
      console.log('📢 UserReports - Sesli komut alındı:', { type, command });
      
      // Command kontrolü - undefined/null gelirse false dön
      if (!command || typeof command !== 'string') {
        console.warn('⚠️ UserReports - Geçersiz komut:', command);
        return false;
      }
      
      // Sadece custom ve submit tiplerini işle
      if (type !== 'custom' && type !== 'submit') {
        return false;
      }
      
      // Helper function to get category name
      const getCategoryNameForReport = (categoryId) => {
        const category = categories.find(c => c.id === categoryId);
        return category?.name || 'Bilinmeyen Kategori';
      };
      
      // Kategori ismiyle bildirim açma: "kaldırım bildirimi aç", "rampa bildirimini göster"
      const categoryMatch = command.match(/(.+?)\s+bildirimi?.*?(aç|göster)/i);
      if (categoryMatch) {
        const searchTerm = categoryMatch[1].toLowerCase().trim();
        console.log('🔍 Kategori araniyor:', searchTerm);
        
        // Kategori bul
        const matchedCategory = categories.find(cat => {
          const catNameLower = cat.name.toLowerCase();
          // Tam eşleşme
          if (catNameLower === searchTerm) return true;
          // Kategori adı search term'i içeriyor
          if (catNameLower.includes(searchTerm)) return true;
          // Search term kategori adını içeriyor
          if (searchTerm.includes(catNameLower)) return true;
          // Kelimelere böl ve eşleştir
          const catWords = catNameLower.split(' ');
          const searchWords = searchTerm.split(' ');
          return catWords.some(cw => searchWords.some(sw => sw.includes(cw) || cw.includes(sw)));
        });
        
        if (matchedCategory) {
          console.log('✅ Kategori eşleşti:', matchedCategory.name);
          // Bu kategorideki ilk bildirimi bul
          const reportWithCategory = reports.find(r => r.categoryId === matchedCategory.id);
          if (reportWithCategory) {
            ttsService.speak(`${matchedCategory.name} bildirimi açılıyor`).catch(() => {});
            navigate(`/user/reports/${reportWithCategory.id}`);
            return true;
          } else {
            ttsService.speak(`${matchedCategory.name} kategorisinde bildiriminiz bulunmuyor`).catch(() => {});
            return true;
          }
        }
      }
      
      // Sayı bazlı komutlar: "birinci bildirimi aç", "ikinci bildirimi aç"
      const numberMatch = command.match(/(birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu|onuncu) bildirimi? (aç|göster)/i);
      if (numberMatch) {
        const numbers = {
          'birinci': 0, 'ikinci': 1, 'üçüncü': 2, 'dördüncü': 3, 'beşinci': 4,
          'altıncı': 5, 'yedinci': 6, 'sekizinci': 7, 'dokuzuncu': 8, 'onuncu': 9
        };
        const index = numbers[numberMatch[1].toLowerCase()];
        if (index < reports.length) {
          const report = reports[index];
          const categoryName = getCategoryNameForReport(report.categoryId);
          ttsService.speak(`${categoryName} bildirimi açılıyor`).catch(() => {});
          navigate(`/user/reports/${report.id}`);
          return true;
        } else {
          ttsService.speak(`${numberMatch[1]} bildirim bulunamadı`).catch(() => {});
          return true;
        }
      }

      // "son bildirimi aç"
      if (command.match(/son bildirimi? (aç|göster)/i)) {
        const lastReport = reports[reports.length - 1];
        const categoryName = getCategoryNameForReport(lastReport.categoryId);
        ttsService.speak(`${categoryName} bildirimi açılıyor`).catch(() => {});
        navigate(`/user/reports/${lastReport.id}`);
        return true;
      }

      // "ilk bildirimi aç"
      if (command.match(/ilk bildirimi? (aç|göster)/i)) {
        const firstReport = reports[0];
        const categoryName = getCategoryNameForReport(firstReport.categoryId);
        ttsService.speak(`${categoryName} bildirimi açılıyor`).catch(() => {});
        navigate(`/user/reports/${firstReport.id}`);
        return true;
      }

      console.log('⚠️ UserReports - Komut eşleşmedi');
      return false;
    }, 'user-reports-page');

    return cleanup;
  }, [reports, categories, registerCommandHandler, navigate]);

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Bilinmeyen Kategori';
  };

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('📋 Bildirimler yükleniyor... User ID:', currentUser.uid);
      
      const [reportsData, categoriesData] = await Promise.all([
        getReportsByUser(currentUser.uid),
        getViolationCategories()
      ]);
      
      console.log('✅ Bildirimler yüklendi:', reportsData.length, 'adet');
      console.log('✅ Kategoriler yüklendi:', categoriesData.length, 'adet');
      
      setReports(reportsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('❌ Bildirimler yükleme hatası:', error);
      console.error('❌ Hata detayı:', error.message);
      console.error('❌ Hata kodu:', error.code);
      setError('Bildirimler yüklenirken bir hata oluştu: ' + error.message);
      ttsService.speak('Bildirimler yüklenirken bir hata oluştu').catch(() => {});
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingSpinner message="Bildirimler yükleniyor..." />;
  }

  return (
    <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Bildirimlerim</h1>
          <Link to="/user/reports/new" style={styles.newButton}>
            + Yeni Bildirim
          </Link>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {reports.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>Henüz bildiriminiz bulunmuyor.</p>
            <Link to="/user/reports/new" style={styles.emptyButton}>
              İlk Bildirimi Oluştur
            </Link>
          </div>
        ) : (
          <div style={styles.reportsList}>
            {reports.map(report => (
              <Link
                key={report.id}
                to={`/user/reports/${report.id}`}
                style={styles.reportCard}
              >
                <div style={styles.reportHeader}>
                  <h3 style={styles.reportTitle}>
                    {getCategoryName(report.categoryId)}
                  </h3>
                  <StatusBadge status={report.status} />
                </div>

                <p style={styles.reportDescription}>
                  {report.description?.substring(0, 100)}
                  {report.description?.length > 100 && '...'}
                </p>

                <div style={styles.reportMeta}>
                  <span style={styles.metaItem}>
                    📍 {report.city}, {report.district}
                  </span>
                  <span style={styles.metaItem}>
                    📅 {formatDate(report.createdAt)}
                  </span>
                </div>

                {report.photoUrl && (
                  <div style={styles.photoContainer}>
                    <img 
                      src={report.photoUrl} 
                      alt="İhlal fotoğrafı" 
                      style={styles.photo}
                    />
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
  );
};

// Ana wrapper komponenti
const UserReports = () => {
  return (
    <Layout>
      <UserReportsContent />
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '2rem',
  },
  newButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  error: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e74c3c',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    marginBottom: '1.5rem',
  },
  emptyButton: {
    display: 'inline-block',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: '600',
  },
  reportsList: {
    display: 'grid',
    gap: '1.5rem',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  },
  reportCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
  },
  reportHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    gap: '1rem',
  },
  reportTitle: {
    margin: 0,
    fontSize: '1.1rem',
    color: '#2c3e50',
    flex: 1,
  },
  reportDescription: {
    margin: '0 0 1rem 0',
    color: '#7f8c8d',
    lineHeight: '1.5',
    fontSize: '0.95rem',
  },
  reportMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: '#95a5a6',
    marginTop: 'auto',
  },
  metaItem: {
    display: 'block',
  },
  photoContainer: {
    marginTop: '1rem',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
  },
};

export default UserReports;

