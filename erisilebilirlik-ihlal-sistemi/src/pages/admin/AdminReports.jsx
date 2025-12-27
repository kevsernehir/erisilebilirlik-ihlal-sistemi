import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllReports, getViolationCategories } from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [searchText, setSearchText] = useState('');

  const statuses = ['Yeni', 'İnceleniyor', 'EkipYönlendirildi', 'MüdahaleEdildi', 'Çözüldü', 'Reddedildi'];

  useEffect(() => {
    loadData();
    ttsService.speak('Tüm bildirimler sayfasındasınız');
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reports, filterStatus, filterCategory, searchText]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportsData, categoriesData] = await Promise.all([
        getAllReports(),
        getViolationCategories()
      ]);
      
      setReports(reportsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading reports:', error);
      setError('Bildirimler yüklenirken bir hata oluştu');
      ttsService.speak('Bildirimler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reports];

    // Filter by status
    if (filterStatus) {
      filtered = filtered.filter(r => r.status === filterStatus);
    }

    // Filter by category
    if (filterCategory) {
      filtered = filtered.filter(r => r.categoryId === filterCategory);
    }

    // Search in description and address
    if (searchText) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(r => 
        r.description?.toLowerCase().includes(search) ||
        r.city?.toLowerCase().includes(search) ||
        r.district?.toLowerCase().includes(search) ||
        r.addressText?.toLowerCase().includes(search)
      );
    }

    setFilteredReports(filtered);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Bilinmeyen';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const clearFilters = () => {
    setFilterStatus('');
    setFilterCategory('');
    setSearchText('');
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Bildirimler yükleniyor..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Tüm Bildirimler</h1>
          <div style={styles.stats}>
            <span style={styles.statItem}>Toplam: {reports.length}</span>
            <span style={styles.statItem}>Filtrelenen: {filteredReports.length}</span>
          </div>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* Filters */}
        <div style={styles.filtersCard}>
          <h3 style={styles.filterTitle}>Filtreler</h3>
          <div style={styles.filtersGrid}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Durum</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="">Tümü</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Kategori</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="">Tümü</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Arama</label>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Açıklama veya adres..."
                style={styles.filterInput}
              />
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>&nbsp;</label>
              <button onClick={clearFilters} style={styles.clearButton}>
                Filtreleri Temizle
              </button>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        {filteredReports.length === 0 ? (
          <div style={styles.emptyState}>
            <p>Gösterilecek bildirim bulunamadı.</p>
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Tarih</th>
                  <th style={styles.th}>Kategori</th>
                  <th style={styles.th}>Konum</th>
                  <th style={styles.th}>Durum</th>
                  <th style={styles.th}>Atanan</th>
                  <th style={styles.th}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map(report => (
                  <tr key={report.id} style={styles.tr}>
                    <td style={styles.td}>{formatDate(report.createdAt)}</td>
                    <td style={styles.td}>{getCategoryName(report.categoryId)}</td>
                    <td style={styles.td}>{report.city}, {report.district}</td>
                    <td style={styles.td}>
                      <StatusBadge status={report.status} />
                    </td>
                    <td style={styles.td}>
                      {report.assignedStaffId ? '✓ Atandı' : '-'}
                    </td>
                    <td style={styles.td}>
                      <Link to={`/admin/reports/${report.id}`} style={styles.viewButton}>
                        İncele
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
  stats: {
    display: 'flex',
    gap: '1rem',
  },
  statItem: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    borderRadius: '4px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  error: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e74c3c',
  },
  filtersCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  filterTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.2rem',
  },
  filtersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  filterLabel: {
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#2c3e50',
    fontSize: '0.9rem',
  },
  filterSelect: {
    padding: '0.5rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  filterInput: {
    padding: '0.5rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    color: '#7f8c8d',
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
  viewButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '600',
    display: 'inline-block',
  },
};

export default AdminReports;

