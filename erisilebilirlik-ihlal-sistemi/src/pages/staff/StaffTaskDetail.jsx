import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  getReportById, 
  getReportActions, 
  getViolationCategories,
  updateReportStatus,
  addReportAction
} from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const StaffTaskDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [actions, setActions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Action states
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const staffStatuses = ['EkipYönlendirildi', 'MüdahaleEdildi', 'Çözüldü'];

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [taskData, actionsData, categoriesData] = await Promise.all([
        getReportById(id),
        getReportActions(id),
        getViolationCategories()
      ]);

      if (!taskData) {
        setError('Görev bulunamadı');
        ttsService.speak('Görev bulunamadı');
        return;
      }

      // Check if this task is assigned to current user
      if (taskData.assignedStaffId !== currentUser.uid) {
        setError('Bu görevi görüntüleme yetkiniz yok');
        ttsService.speak('Bu görevi görüntüleme yetkiniz yok');
        return;
      }

      setTask(taskData);
      setActions(actionsData);
      setCategories(categoriesData);
      setNewStatus(taskData.status);
      ttsService.speak('Görev detayları yüklendi');
    } catch (error) {
      console.error('Error loading task:', error);
      setError('Görev yüklenirken bir hata oluştu');
      ttsService.speak('Görev yüklenirken bir hata oluştu');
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

  const handleUpdateStatus = async () => {
    if (newStatus === task.status && !note) {
      setError('Durum değişmedi veya not eklenmedi');
      return;
    }

    setSubmitting(true);
    setError('');
    
    try {
      if (newStatus !== task.status) {
        await updateReportStatus(id, newStatus, currentUser.uid, note);
        setSuccessMessage('Durum başarıyla güncellendi');
        await ttsService.speak('Durum güncellendi');
      } else if (note) {
        await addReportAction({
          reportId: id,
          userId: currentUser.uid,
          actionType: 'Comment',
          description: note
        });
        setSuccessMessage('Not başarıyla eklendi');
        await ttsService.speak('Not eklendi');
      }
      
      await loadData();
      setNote('');
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Durum güncelleme hatası');
      ttsService.speak('Durum güncelleme hatası');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Görev yükleniyor..." />
      </Layout>
    );
  }

  if (error || !task) {
    return (
      <Layout>
        <div style={styles.errorContainer}>
          <h2>Hata</h2>
          <p>{error || 'Görev bulunamadı'}</p>
          <button onClick={() => navigate('/staff/tasks')} style={styles.backButton}>
            Geri Dön
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <button onClick={() => navigate('/staff/tasks')} style={styles.backLink}>
          ← Geri
        </button>

        {successMessage && (
          <div style={styles.success}>
            {successMessage}
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <div style={styles.grid}>
          {/* Left Column - Task Details */}
          <div style={styles.leftColumn}>
            <div style={styles.card}>
              <div style={styles.header}>
                <h1 style={styles.title}>{getCategoryName(task.categoryId)}</h1>
                <StatusBadge status={task.status} />
              </div>

              {task.photoUrl && (
                <div style={styles.photoContainer}>
                  <img src={task.photoUrl} alt="İhlal fotoğrafı" style={styles.photo} />
                </div>
              )}

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Açıklama</h3>
                <p style={styles.description}>{task.description}</p>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Adres Bilgileri</h3>
                <div style={styles.addressInfo}>
                  <p><strong>İl:</strong> {task.city}</p>
                  <p><strong>İlçe:</strong> {task.district}</p>
                  {task.neighborhood && <p><strong>Mahalle:</strong> {task.neighborhood}</p>}
                  {task.street && <p><strong>Sokak:</strong> {task.street}</p>}
                  <p><strong>Açık Adres:</strong> {task.addressText}</p>
                </div>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Görev Bilgileri</h3>
                <div style={styles.infoGrid}>
                  <div>
                    <strong>Oluşturma Tarihi:</strong><br />
                    {formatDate(task.createdAt)}
                  </div>
                  <div>
                    <strong>Size Atanma:</strong><br />
                    {formatDate(task.updatedAt)}
                  </div>
                  {task.closedAt && (
                    <div>
                      <strong>Çözülme Tarihi:</strong><br />
                      {formatDate(task.closedAt)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Actions */}
          <div style={styles.rightColumn}>
            {/* Update Status */}
            <div style={styles.actionCard}>
              <h3 style={styles.actionTitle}>Durum Güncelle</h3>
              <div style={styles.formGroup}>
                <label style={styles.label}>Yeni Durum</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={styles.select}
                  disabled={task.status === 'Çözüldü' || task.status === 'Reddedildi'}
                >
                  {staffStatuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Not *</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows="4"
                  style={styles.textarea}
                  placeholder="Yapılan işlem hakkında detaylı açıklama..."
                  disabled={task.status === 'Çözüldü' || task.status === 'Reddedildi'}
                />
              </div>

              <button
                onClick={handleUpdateStatus}
                disabled={submitting || task.status === 'Çözüldü' || task.status === 'Reddedildi'}
                style={{
                  ...styles.actionButton,
                  opacity: submitting || task.status === 'Çözüldü' || task.status === 'Reddedildi' ? 0.6 : 1,
                  cursor: submitting || task.status === 'Çözüldü' || task.status === 'Reddedildi' ? 'not-allowed' : 'pointer'
                }}
              >
                {submitting ? 'Güncelleniyor...' : 'Güncelle'}
              </button>

              {(task.status === 'Çözüldü' || task.status === 'Reddedildi') && (
                <p style={styles.completedNote}>
                  ✓ Bu görev tamamlanmıştır
                </p>
              )}
            </div>

            {/* Quick Actions */}
            {task.status !== 'Çözüldü' && task.status !== 'Reddedildi' && (
              <div style={styles.actionCard}>
                <h3 style={styles.actionTitle}>Hızlı İşlemler</h3>
                <div style={styles.quickActions}>
                  <button
                    onClick={() => {
                      setNewStatus('MüdahaleEdildi');
                      setNote('Sahaya müdahale edildi. İşlem devam ediyor.');
                    }}
                    style={styles.quickActionBtn}
                  >
                    🚧 Müdahale Edildi
                  </button>
                  <button
                    onClick={() => {
                      setNewStatus('Çözüldü');
                      setNote('İhlal giderildi. Görev tamamlandı.');
                    }}
                    style={{
                      ...styles.quickActionBtn,
                      backgroundColor: '#27ae60'
                    }}
                  >
                    ✅ Görevi Tamamla
                  </button>
                </div>
              </div>
            )}

            {/* Action History */}
            <div style={styles.actionCard}>
              <h3 style={styles.actionTitle}>İşlem Geçmişi</h3>
              <div style={styles.timeline}>
                {actions.map((action) => (
                  <div key={action.id} style={styles.timelineItem}>
                    <div style={styles.timelineHeader}>
                      <span style={styles.timelineType}>{action.actionType}</span>
                      <span style={styles.timelineDate}>{formatDate(action.createdAt)}</span>
                    </div>
                    <p style={styles.timelineDescription}>{action.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '1400px',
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
  success: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #c3e6cb',
  },
  error: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e74c3c',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  leftColumn: {
    minWidth: 0,
  },
  rightColumn: {
    minWidth: 0,
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  actionCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '1.5rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    gap: '1rem',
    flexWrap: 'wrap',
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
  actionTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.1rem',
  },
  formGroup: {
    marginBottom: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#2c3e50',
    fontSize: '0.9rem',
  },
  select: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    resize: 'vertical',
  },
  actionButton: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  completedNote: {
    marginTop: '1rem',
    padding: '0.75rem',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '4px',
    textAlign: 'center',
    fontWeight: '600',
  },
  quickActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  quickActionBtn: {
    padding: '0.75rem',
    backgroundColor: '#f39c12',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'left',
  },
  timeline: {
    maxHeight: '400px',
    overflowY: 'auto',
  },
  timelineItem: {
    marginBottom: '1rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    borderLeft: '3px solid #3498db',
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
    fontSize: '0.9rem',
  },
  timelineDate: {
    fontSize: '0.75rem',
    color: '#7f8c8d',
  },
  timelineDescription: {
    margin: 0,
    color: '#555',
    fontSize: '0.85rem',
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

// Media query for responsive layout
const mediaQuery = window.matchMedia('(max-width: 968px)');
if (mediaQuery.matches) {
  styles.grid.gridTemplateColumns = '1fr';
}

export default StaffTaskDetail;

