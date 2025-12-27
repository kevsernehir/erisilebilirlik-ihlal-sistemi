import { useState, useEffect } from 'react';
import { getReportStats, getViolationCategories } from '../../services/db';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnalytics();
    ttsService.speak('Raporlar sayfasındasınız');
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [statsData, categoriesData] = await Promise.all([
        getReportStats(),
        getViolationCategories()
      ]);
      
      setStats(statsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading analytics:', error);
      setError('İstatistikler yüklenirken bir hata oluştu');
      ttsService.speak('İstatistikler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Diğer';
  };

  const getStatusColor = (status) => {
    const colors = {
      'Yeni': '#3498db',
      'İnceleniyor': '#f39c12',
      'EkipYönlendirildi': '#9b59b6',
      'MüdahaleEdildi': '#e67e22',
      'Çözüldü': '#27ae60',
      'Reddedildi': '#e74c3c',
    };
    return colors[status] || '#95a5a6';
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="İstatistikler yükleniyor..." />
      </Layout>
    );
  }

  if (error || !stats) {
    return (
      <Layout>
        <div style={styles.errorContainer}>
          <h2>Hata</h2>
          <p>{error || 'İstatistikler yüklenemedi'}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Analitik Raporlar</h1>

        {/* Overall Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>📊</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.total}</h3>
              <p style={styles.statLabel}>Toplam Bildirim</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>✅</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.byStatus['Çözüldü'] || 0}</h3>
              <p style={styles.statLabel}>Çözülen Bildirim</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>⏳</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>
                {stats.byStatus['İnceleniyor'] || 0 + stats.byStatus['EkipYönlendirildi'] || 0}
              </h3>
              <p style={styles.statLabel}>Devam Eden</p>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>⏱️</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.avgResolutionTime}</h3>
              <p style={styles.statLabel}>Ort. Çözüm Süresi (Gün)</p>
            </div>
          </div>
        </div>

        {/* Status Distribution */}
        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>Durum Dağılımı</h2>
          <div style={styles.chartContainer}>
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const percentage = stats.total > 0 ? (count / stats.total * 100).toFixed(1) : 0;
              return (
                <div key={status} style={styles.chartRow}>
                  <div style={styles.chartLabel}>
                    <span style={styles.chartLabelText}>{status}</span>
                    <span style={styles.chartValue}>{count} ({percentage}%)</span>
                  </div>
                  <div style={styles.chartBarContainer}>
                    <div
                      style={{
                        ...styles.chartBar,
                        width: `${percentage}%`,
                        backgroundColor: getStatusColor(status)
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution */}
        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>Kategori Dağılımı</h2>
          <div style={styles.chartContainer}>
            {Object.entries(stats.byCategory).map(([categoryId, count]) => {
              const percentage = stats.total > 0 ? (count / stats.total * 100).toFixed(1) : 0;
              return (
                <div key={categoryId} style={styles.chartRow}>
                  <div style={styles.chartLabel}>
                    <span style={styles.chartLabelText}>{getCategoryName(categoryId)}</span>
                    <span style={styles.chartValue}>{count} ({percentage}%)</span>
                  </div>
                  <div style={styles.chartBarContainer}>
                    <div
                      style={{
                        ...styles.chartBar,
                        width: `${percentage}%`,
                        backgroundColor: '#3498db'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Table */}
        <div style={styles.summaryCard}>
          <h2 style={styles.chartTitle}>Özet Bilgiler</h2>
          <table style={styles.summaryTable}>
            <tbody>
              <tr>
                <td style={styles.summaryLabel}>Toplam Bildirim:</td>
                <td style={styles.summaryValue}>{stats.total}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>Yeni Bildirimler:</td>
                <td style={styles.summaryValue}>{stats.byStatus['Yeni'] || 0}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>İncelenmekte:</td>
                <td style={styles.summaryValue}>{stats.byStatus['İnceleniyor'] || 0}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>Ekip Yönlendirildi:</td>
                <td style={styles.summaryValue}>{stats.byStatus['EkipYönlendirildi'] || 0}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>Müdahale Edildi:</td>
                <td style={styles.summaryValue}>{stats.byStatus['MüdahaleEdildi'] || 0}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>Çözüldü:</td>
                <td style={styles.summaryValue}>{stats.byStatus['Çözüldü'] || 0}</td>
              </tr>
              <tr>
                <td style={styles.summaryLabel}>Reddedildi:</td>
                <td style={styles.summaryValue}>{stats.byStatus['Reddedildi'] || 0}</td>
              </tr>
              <tr style={styles.summaryHighlight}>
                <td style={styles.summaryLabel}>Ortalama Çözüm Süresi:</td>
                <td style={styles.summaryValue}>{stats.avgResolutionTime} gün</td>
              </tr>
            </tbody>
          </table>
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
  title: {
    margin: '0 0 2rem 0',
    color: '#2c3e50',
    fontSize: '2rem',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  statIcon: {
    fontSize: '3rem',
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    margin: '0 0 0.5rem 0',
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statLabel: {
    margin: 0,
    fontSize: '0.9rem',
    color: '#7f8c8d',
  },
  chartCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  chartTitle: {
    margin: '0 0 1.5rem 0',
    color: '#2c3e50',
    fontSize: '1.5rem',
  },
  chartContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  chartRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  chartLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
  },
  chartLabelText: {
    fontWeight: '600',
    color: '#2c3e50',
  },
  chartValue: {
    color: '#7f8c8d',
  },
  chartBarContainer: {
    height: '24px',
    backgroundColor: '#ecf0f1',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  chartBar: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: '0.5rem',
    minWidth: '2%',
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  summaryTable: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  summaryLabel: {
    padding: '0.75rem',
    textAlign: 'left',
    color: '#555',
    borderBottom: '1px solid #ecf0f1',
  },
  summaryValue: {
    padding: '0.75rem',
    textAlign: 'right',
    fontWeight: '600',
    color: '#2c3e50',
    borderBottom: '1px solid #ecf0f1',
  },
  summaryHighlight: {
    backgroundColor: '#e8f4f8',
  },
};

export default AdminAnalytics;

