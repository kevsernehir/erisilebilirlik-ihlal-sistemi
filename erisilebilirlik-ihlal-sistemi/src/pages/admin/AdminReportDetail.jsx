import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  getReportById, 
  getReportActions, 
  getViolationCategories,
  getAllStaff,
  assignReportToStaff,
  updateReportStatus,
  addReportAction
} from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const AdminReportDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [actions, setActions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Action states
  const [selectedStaff, setSelectedStaff] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const statuses = ['Yeni', 'İnceleniyor', 'EkipYönlendirildi', 'MüdahaleEdildi', 'Çözüldü', 'Reddedildi'];

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportData, actionsData, categoriesData, staffData] = await Promise.all([
        getReportById(id),
        getReportActions(id),
        getViolationCategories(),
        getAllStaff()
      ]);

      if (!reportData) {
        setError('Bildirim bulunamadı');
        ttsService.speak('Bildirim bulunamadı');
        return;
      }

      setReport(reportData);
      setActions(actionsData);
      setCategories(categoriesData);
      setStaffList(staffData.filter(s => s.role === 'Staff' && s.isActive));
      setNewStatus(reportData.status);
      ttsService.speak('Bildirim detayları yüklendi');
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

  const handleAssignStaff = async () => {
    if (!selectedStaff) {
      setError('Lütfen bir personel seçin');
      return;
    }

    setSubmitting(true);
    setError('');
    
    try {
      await assignReportToStaff(id, selectedStaff, currentUser.uid);
      setSuccessMessage('Bildirim personele başarıyla atandı');
      await ttsService.speak('Bildirim personele atandı');
      await loadData();
      setSelectedStaff('');
    } catch (error) {
      console.error('Error assigning staff:', error);
      setError('Personel atama hatası');
      ttsService.speak('Personel atama hatası');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (newStatus === report.status && !note) {
      setError('Durum değişmedi veya not eklenmedi');
      return;
    }

    setSubmitting(true);
    setError('');
    
    try {
      if (newStatus !== report.status) {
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
        <LoadingSpinner message="Bildirim yükleniyor..." />
      </Layout>
    );
  }

  if (error && !report) {
    return (
      <Layout>
        <div style={styles.errorContainer}>
          <h2>Hata</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/admin/reports')} style={styles.backButton}>
            Geri Dön
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <button onClick={() => navigate('/admin/reports')} style={styles.backLink}>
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
          {/* Left Column - Report Details */}
          <div style={styles.leftColumn}>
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

              {report.satisfactionScore && (
                <div style={styles.section}>
                  <h3 style={styles.sectionTitle}>Kullanıcı Değerlendirmesi</h3>
                  <div style={styles.stars}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} style={{ fontSize: '1.5rem', color: star <= report.satisfactionScore ? '#f39c12' : '#ccc' }}>
                        ★
                      </span>
                    ))}
                  </div>
                  {report.satisfactionComment && (
                    <p style={styles.comment}>{report.satisfactionComment}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Actions */}
          <div style={styles.rightColumn}>
            {/* Assign Staff */}
            <div style={styles.actionCard}>
              <h3 style={styles.actionTitle}>Personel Ata</h3>
              {report.assignedStaffId ? (
                <p style={styles.assignedInfo}>✓ Personel atandı</p>
              ) : (
                <>
                  <select
                    value={selectedStaff}
                    onChange={(e) => setSelectedStaff(e.target.value)}
                    style={styles.select}
                  >
                    <option value="">Personel seçiniz...</option>
                    {staffList.map(staff => (
                      <option key={staff.id} value={staff.id}>
                        {staff.fullName}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAssignStaff}
                    disabled={submitting || !selectedStaff}
                    style={{
                      ...styles.actionButton,
                      opacity: submitting || !selectedStaff ? 0.6 : 1,
                      cursor: submitting || !selectedStaff ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Personele Ata
                  </button>
                </>
              )}
            </div>

            {/* Update Status */}
            <div style={styles.actionCard}>
              <h3 style={styles.actionTitle}>Durum Güncelle</h3>
              <div style={styles.formGroup}>
                <label style={styles.label}>Yeni Durum</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={styles.select}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Not (Opsiyonel)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows="3"
                  style={styles.textarea}
                  placeholder="Durum değişikliği ile ilgili not..."
                />
              </div>

              <button
                onClick={handleUpdateStatus}
                disabled={submitting}
                style={{
                  ...styles.actionButton,
                  backgroundColor: '#27ae60',
                  opacity: submitting ? 0.6 : 1,
                  cursor: submitting ? 'not-allowed' : 'pointer'
                }}
              >
                Güncelle
              </button>
            </div>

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
  stars: {
    marginBottom: '0.5rem',
  },
  comment: {
    margin: '0.5rem 0 0 0',
    color: '#555',
    fontStyle: 'italic',
  },
  actionTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.1rem',
  },
  assignedInfo: {
    color: '#27ae60',
    fontWeight: '600',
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
    marginBottom: '1rem',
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

export default AdminReportDetail;

