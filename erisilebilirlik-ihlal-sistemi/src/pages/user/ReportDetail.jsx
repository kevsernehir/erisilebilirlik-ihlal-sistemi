import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useVoiceControlContext } from '../../contexts/VoiceControlContext';
import { 
  getReportById, 
  getReportActions, 
  getViolationCategories,
  addReportRating 
} from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const ReportDetailContent = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { registerCommandHandler } = useVoiceControlContext();
  const [report, setReport] = useState(null);
  const [actions, setActions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Rating state
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const handleRatingSubmit = useCallback(async () => {
    if (rating === 0) {
      ttsService.speak('Lütfen puan veriniz');
      return;
    }

    setSubmittingRating(true);
    try {
      await addReportRating(id, rating, comment);
      setShowRating(false);
      await ttsService.speak('Değerlendirmeniz kaydedildi. Teşekkür ederiz');
      // Reload data after rating
      const [reportData, actionsData, categoriesData] = await Promise.all([
        getReportById(id),
        getReportActions(id),
        getViolationCategories()
      ]);
      setReport(reportData);
      setActions(actionsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error submitting rating:', error);
      ttsService.speak('Değerlendirme kaydedilirken bir hata oluştu');
    } finally {
      setSubmittingRating(false);
    }
  }, [rating, id, comment]);

  // Sesli komutları kaydet
  useEffect(() => {
    if (!showRating) return; // Sadece rating açıkken sesli komutları dinle

    const cleanup = registerCommandHandler(({ type, command }) => {
      console.log('📢 ReportDetail - Sesli komut alındı:', { type, command });
      
      // Command kontrolü - undefined/null gelirse false dön
      if (!command || typeof command !== 'string') {
        console.warn('⚠️ ReportDetail - Geçersiz komut:', command);
        return false;
      }
      
      // Sadece custom ve submit tiplerini işle
      if (type !== 'custom' && type !== 'submit') {
        return false;
      }

      // "yorum: [metin]" veya "yorum [metin]"
      if (command.includes('yorum')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else {
          value = command.replace('yorum', '').trim();
        }
        
        if (value) {
          console.log('✅ Yorum eklendi:', value);
          setComment(value);
          ttsService.speak('Yorum eklendi').catch(() => {});
          return true;
        }
      }

      // "bir yıldız", "iki yıldız", "4 yıldız", "5 yıldız ver" vb.
      const ratingMatch = command.match(/(bir|iki|üç|dört|beş|1|2|3|4|5)\s*yıldız/i);
      if (ratingMatch) {
        const ratingNumbers = {
          'bir': 1, 'iki': 2, 'üç': 3, 'dört': 4, 'beş': 5,
          '1': 1, '2': 2, '3': 3, '4': 4, '5': 5
        };
        const ratingValue = ratingNumbers[ratingMatch[1].toLowerCase()];
        if (ratingValue) {
          console.log('✅ Rating ayarlandı:', ratingValue);
          setRating(ratingValue);
          const displayText = isNaN(ratingMatch[1]) ? ratingMatch[1] : `${ratingValue}`;
          ttsService.speak(`${displayText} yıldız verildi`).catch(() => {});
          return true;
        }
      }

      // "değerlendirmeyi gönder" veya "gönder"
      if (command.match(/değerlendirmeyi? gönder|gönder/i)) {
        if (rating === 0) {
          ttsService.speak('Lütfen önce puan veriniz').catch(() => {});
        } else {
          console.log('✅ Değerlendirme gönderiliyor');
          handleRatingSubmit();
        }
        return true;
      }

      console.log('⚠️ ReportDetail - Komut eşleşmedi');
      return false;
    }, 'report-detail-page');

    return cleanup;
  }, [showRating, rating, registerCommandHandler, handleRatingSubmit]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportData, actionsData, categoriesData] = await Promise.all([
        getReportById(id),
        getReportActions(id),
        getViolationCategories()
      ]);

      if (!reportData) {
        setError('Bildirim bulunamadı');
        ttsService.speak('Bildirim bulunamadı');
        return;
      }

      // Check if user owns this report
      if (reportData.userId !== currentUser.uid) {
        setError('Bu bildirimi görüntüleme yetkiniz yok');
        ttsService.speak('Bu bildirimi görüntüleme yetkiniz yok');
        return;
      }

      setReport(reportData);
      setActions(actionsData);
      setCategories(categoriesData);
      
      // Show rating option if solved and not yet rated
      if (reportData.status === 'Çözüldü' && !reportData.satisfactionScore) {
        setShowRating(true);
      }

      // Bildirim durumunu sesli olarak söyle
      const category = categoriesData.find(c => c.id === reportData.categoryId);
      const categoryName = category?.name || 'Bildirim';
      const statusMessage = `${categoryName} bildirimi yüklendi. Durum: ${reportData.status}`;
      ttsService.speak(statusMessage);
    } catch (error) {
      console.error('Error loading report:', error);
      setError('Bildirim yüklenirken bir hata oluştu');
      ttsService.speak('Bildirim yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Bilinmeyen Kategori';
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
    return <LoadingSpinner message="Bildirim yükleniyor..." />;
  }

  if (error || !report) {
    return (
      <div style={styles.errorContainer}>
        <h2>Hata</h2>
        <p>{error || 'Bildirim bulunamadı'}</p>
        <button onClick={() => navigate('/user/reports')} style={styles.backButton}>
          Geri Dön
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
        <button onClick={() => navigate('/user/reports')} style={styles.backLink}>
          ← Geri
        </button>

        <div style={styles.card}>
          <div style={styles.header}>
            <h1 style={styles.title}>{getCategoryName(report.categoryId)}</h1>
            <StatusBadge status={report.status} />
          </div>

          {report.photoUrl && (
            <div style={styles.photoContainer}>
              <img src={report.photoUrl} alt="İhlal fotoğrafı" style={styles.photo} />
            </div>
          )}

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Açıklama</h3>
            <p style={styles.description}>{report.description}</p>
          </div>

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Adres Bilgileri</h3>
            <div style={styles.addressInfo}>
              <p><strong>İl:</strong> {report.city}</p>
              <p><strong>İlçe:</strong> {report.district}</p>
              {report.neighborhood && <p><strong>Mahalle:</strong> {report.neighborhood}</p>}
              {report.street && <p><strong>Sokak:</strong> {report.street}</p>}
              <p><strong>Açık Adres:</strong> {report.addressText}</p>
            </div>
          </div>

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Bildirim Bilgileri</h3>
            <div style={styles.infoGrid}>
              <div>
                <strong>Oluşturma Tarihi:</strong><br />
                {formatDate(report.createdAt)}
              </div>
              <div>
                <strong>Son Güncelleme:</strong><br />
                {formatDate(report.updatedAt)}
              </div>
              {report.closedAt && (
                <div>
                  <strong>Çözülme Tarihi:</strong><br />
                  {formatDate(report.closedAt)}
                </div>
              )}
            </div>
          </div>

          {/* Rating Section */}
          {report.satisfactionScore && (
            <div style={styles.ratingDisplay}>
              <h3 style={styles.sectionTitle}>Değerlendirmeniz</h3>
              <div style={styles.stars}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span key={star} style={{ fontSize: '2rem', color: star <= report.satisfactionScore ? '#f39c12' : '#ccc' }}>
                    ★
                  </span>
                ))}
              </div>
              {report.satisfactionComment && (
                <p style={styles.ratingComment}>{report.satisfactionComment}</p>
              )}
            </div>
          )}

          {showRating && (
            <div style={styles.ratingSection}>
              <h3 style={styles.sectionTitle}>Çözümü Değerlendirin</h3>
              <p style={styles.ratingText}>Hizmetimizi nasıl buldunuz?</p>
              <div style={styles.stars}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    style={{
                      ...styles.starButton,
                      fontSize: '2rem',
                      color: star <= rating ? '#f39c12' : '#ccc'
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Yorumunuz (opsiyonel)"
                style={styles.ratingTextarea}
                rows="3"
              />
              <button
                onClick={handleRatingSubmit}
                disabled={submittingRating || rating === 0}
                style={{
                  ...styles.submitRatingBtn,
                  opacity: submittingRating || rating === 0 ? 0.6 : 1,
                  cursor: submittingRating || rating === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                {submittingRating ? 'Gönderiliyor...' : 'Değerlendirmeyi Gönder'}
              </button>
            </div>
          )}

          {/* Action History */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>İşlem Geçmişi</h3>
            <div style={styles.timeline}>
              {actions.map((action, index) => (
                <div key={action.id} style={styles.timelineItem}>
                  <div style={styles.timelineDot}></div>
                  <div style={styles.timelineContent}>
                    <div style={styles.timelineHeader}>
                      <span style={styles.timelineType}>{action.actionType}</span>
                      <span style={styles.timelineDate}>{formatDate(action.createdAt)}</span>
                    </div>
                    <p style={styles.timelineDescription}>{action.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
  );
};

// Ana wrapper komponenti
const ReportDetail = () => {
  return (
    <Layout>
      <ReportDetailContent />
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  backLink: {
    display: 'inline-block',
    marginBottom: '1rem',
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: '600',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    gap: '1rem',
  },
  title: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '1.8rem',
    flex: 1,
  },
  photoContainer: {
    marginBottom: '2rem',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    maxHeight: '400px',
    objectFit: 'contain',
    backgroundColor: '#f5f5f5',
  },
  section: {
    marginBottom: '2rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #ecf0f1',
  },
  sectionTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.2rem',
  },
  description: {
    margin: 0,
    color: '#555',
    lineHeight: '1.6',
    fontSize: '1rem',
  },
  addressInfo: {
    color: '#555',
    lineHeight: '1.8',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    color: '#555',
  },
  ratingDisplay: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  ratingSection: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: '#e8f4f8',
    borderRadius: '8px',
  },
  ratingText: {
    margin: '0 0 1rem 0',
    color: '#555',
  },
  stars: {
    marginBottom: '1rem',
  },
  starButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.25rem',
    transition: 'transform 0.2s',
  },
  ratingTextarea: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    marginBottom: '1rem',
  },
  ratingComment: {
    margin: '1rem 0 0 0',
    color: '#555',
    fontStyle: 'italic',
  },
  submitRatingBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  timeline: {
    position: 'relative',
    paddingLeft: '2rem',
  },
  timelineItem: {
    position: 'relative',
    marginBottom: '1.5rem',
  },
  timelineDot: {
    position: 'absolute',
    left: '-2rem',
    top: '0.5rem',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#3498db',
    border: '2px solid white',
    boxShadow: '0 0 0 2px #3498db',
  },
  timelineContent: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '4px',
  },
  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  timelineType: {
    fontWeight: '600',
    color: '#2c3e50',
  },
  timelineDate: {
    fontSize: '0.85rem',
    color: '#7f8c8d',
  },
  timelineDescription: {
    margin: 0,
    color: '#555',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  backButton: {
    marginTop: '1rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
};

export default ReportDetail;

