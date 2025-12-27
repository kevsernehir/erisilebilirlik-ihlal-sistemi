import { useState, useEffect } from 'react';
import { getAllStaff, updateUser } from '../../services/db';
import { createStaffUser } from '../../services/auth';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const AdminStaff = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New staff form
  const [newStaff, setNewStaff] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'Staff'
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadStaff();
    ttsService.speak('Personel yönetimi sayfasındasınız');
  }, []);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const data = await getAllStaff();
      setStaffList(data);
    } catch (error) {
      console.error('Error loading staff:', error);
      setError('Personel listesi yüklenirken bir hata oluştu');
      ttsService.speak('Personel listesi yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStaff(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!newStaff.fullName || !newStaff.email || !newStaff.phone || !newStaff.password) {
      setError('Tüm alanları doldurunuz');
      return;
    }

    if (newStaff.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }

    setSubmitting(true);
    
    try {
      await createStaffUser(
        newStaff.email,
        newStaff.password,
        newStaff.fullName,
        newStaff.phone,
        newStaff.role // Staff veya Admin rolü
      );
      
      setSuccessMessage(`${newStaff.role === 'Staff' ? 'Personel' : 'Admin'} başarıyla eklendi! ✅`);
      await ttsService.speak('Personel başarıyla eklendi');
      
      setNewStaff({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        role: 'Staff'
      });
      setShowAddForm(false);
      await loadStaff();
    } catch (error) {
      console.error('Error adding staff:', error);
      let errorMessage = 'Personel eklenirken bir hata oluştu';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Bu e-posta adresi zaten kullanımda. Lütfen farklı bir e-posta adresi kullanın.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Geçersiz e-posta adresi';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Şifre çok zayıf. En az 6 karakter olmalıdır.';
      }
      
      setError(errorMessage);
      ttsService.speak(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (staffId, currentStatus) => {
    try {
      await updateUser(staffId, { isActive: !currentStatus });
      setSuccessMessage(`Personel ${!currentStatus ? 'aktif' : 'pasif'} edildi`);
      await ttsService.speak(`Personel ${!currentStatus ? 'aktif' : 'pasif'} edildi`);
      await loadStaff();
    } catch (error) {
      console.error('Error toggling staff status:', error);
      setError('Personel durumu güncellenirken bir hata oluştu');
      ttsService.speak('Personel durumu güncellenirken bir hata oluştu');
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('tr-TR');
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Personel listesi yükleniyor..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Personel Yönetimi</h1>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={styles.addButton}
          >
            {showAddForm ? 'İptal' : '+ Yeni Personel Ekle'}
          </button>
        </div>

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

        {/* Add Staff Form */}
        {showAddForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Yeni Personel Ekle</h3>
            <form onSubmit={handleAddStaff} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Ad Soyad *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={newStaff.fullName}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="Ahmet Yılmaz"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>E-posta *</label>
                  <input
                    type="email"
                    name="email"
                    value={newStaff.email}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="ornek@email.com"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Telefon *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={newStaff.phone}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="0555 123 45 67"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Şifre *</label>
                  <input
                    type="password"
                    name="password"
                    value={newStaff.password}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="En az 6 karakter"
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Rol *</label>
                <select
                  name="role"
                  value={newStaff.role}
                  onChange={handleInputChange}
                  style={styles.select}
                >
                  <option value="Staff">Personel</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  ...styles.submitButton,
                  opacity: submitting ? 0.6 : 1,
                  cursor: submitting ? 'not-allowed' : 'pointer'
                }}
              >
                {submitting ? 'Ekleniyor...' : 'Personel Ekle'}
              </button>
            </form>
          </div>
        )}

        {/* Staff List */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Ad Soyad</th>
                <th style={styles.th}>E-posta</th>
                <th style={styles.th}>Telefon</th>
                <th style={styles.th}>Rol</th>
                <th style={styles.th}>Durum</th>
                <th style={styles.th}>Kayıt Tarihi</th>
                <th style={styles.th}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map(staff => (
                <tr key={staff.id} style={styles.tr}>
                  <td style={styles.td}>{staff.fullName}</td>
                  <td style={styles.td}>{staff.email}</td>
                  <td style={styles.td}>{staff.phone}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.roleBadge,
                      backgroundColor: staff.role === 'Admin' ? '#e74c3c' : '#3498db'
                    }}>
                      {staff.role}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: staff.isActive ? '#27ae60' : '#95a5a6'
                    }}>
                      {staff.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td style={styles.td}>{formatDate(staff.createdAt)}</td>
                  <td style={styles.td}>
                    <button
                      onClick={() => handleToggleActive(staff.id, staff.isActive)}
                      style={{
                        ...styles.actionButton,
                        backgroundColor: staff.isActive ? '#e74c3c' : '#27ae60'
                      }}
                    >
                      {staff.isActive ? 'Pasif Et' : 'Aktif Et'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {staffList.length === 0 && (
            <div style={styles.emptyState}>
              <p>Henüz personel eklenmemiş.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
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
  addButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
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
  formCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  formTitle: {
    margin: '0 0 1.5rem 0',
    color: '#2c3e50',
    fontSize: '1.3rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#2c3e50',
    fontSize: '0.9rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  select: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  submitButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    overflow: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '1rem',
    textAlign: 'left',
    backgroundColor: '#34495e',
    color: 'white',
    fontWeight: '600',
    fontSize: '0.9rem',
    borderBottom: '2px solid #2c3e50',
  },
  tr: {
    borderBottom: '1px solid #ecf0f1',
  },
  td: {
    padding: '1rem',
    fontSize: '0.9rem',
    color: '#555',
  },
  roleBadge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    color: 'white',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    color: 'white',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  actionButton: {
    padding: '0.5rem 1rem',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#7f8c8d',
  },
};

export default AdminStaff;

