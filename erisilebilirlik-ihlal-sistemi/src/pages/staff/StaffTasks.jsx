import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getReportsByStaff, getViolationCategories } from '../../services/db';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

const StaffTasks = () => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, completed

  useEffect(() => {
    loadData();
    ttsService.speak('Görevleriniz sayfasındasınız');
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksData, categoriesData] = await Promise.all([
        getReportsByStaff(currentUser.uid),
        getViolationCategories()
      ]);
      
      setTasks(tasksData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setError('Görevler yüklenirken bir hata oluştu');
      ttsService.speak('Görevler yüklenirken bir hata oluştu');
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

  const getFilteredTasks = () => {
    if (filter === 'pending') {
      return tasks.filter(t => 
        t.status !== 'Çözüldü' && t.status !== 'Reddedildi'
      );
    }
    if (filter === 'completed') {
      return tasks.filter(t => 
        t.status === 'Çözüldü' || t.status === 'Reddedildi'
      );
    }
    return tasks;
  };

  const filteredTasks = getFilteredTasks();

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Görevler yükleniyor..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Görevlerim</h1>
          <div style={styles.stats}>
            <span style={styles.statBadge}>Toplam: {tasks.length}</span>
            <span style={styles.statBadge}>
              Bekleyen: {tasks.filter(t => t.status !== 'Çözüldü' && t.status !== 'Reddedildi').length}
            </span>
          </div>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* Filter Buttons */}
        <div style={styles.filterButtons}>
          <button
            onClick={() => setFilter('all')}
            style={{
              ...styles.filterButton,
              backgroundColor: filter === 'all' ? '#3498db' : '#ecf0f1',
              color: filter === 'all' ? 'white' : '#555'
            }}
          >
            Tümü ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            style={{
              ...styles.filterButton,
              backgroundColor: filter === 'pending' ? '#f39c12' : '#ecf0f1',
              color: filter === 'pending' ? 'white' : '#555'
            }}
          >
            Bekleyen ({tasks.filter(t => t.status !== 'Çözüldü' && t.status !== 'Reddedildi').length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            style={{
              ...styles.filterButton,
              backgroundColor: filter === 'completed' ? '#27ae60' : '#ecf0f1',
              color: filter === 'completed' ? 'white' : '#555'
            }}
          >
            Tamamlanan ({tasks.filter(t => t.status === 'Çözüldü' || t.status === 'Reddedildi').length})
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>
              {filter === 'all' 
                ? 'Henüz size atanmış görev bulunmuyor.' 
                : filter === 'pending'
                ? 'Bekleyen görev bulunmuyor.'
                : 'Tamamlanmış görev bulunmuyor.'}
            </p>
          </div>
        ) : (
          <div style={styles.tasksList}>
            {filteredTasks.map(task => (
              <Link
                key={task.id}
                to={`/staff/tasks/${task.id}`}
                style={styles.taskCard}
              >
                <div style={styles.taskHeader}>
                  <h3 style={styles.taskTitle}>
                    {getCategoryName(task.categoryId)}
                  </h3>
                  <StatusBadge status={task.status} />
                </div>

                <p style={styles.taskDescription}>
                  {task.description?.substring(0, 100)}
                  {task.description?.length > 100 && '...'}
                </p>

                <div style={styles.taskMeta}>
                  <span style={styles.metaItem}>
                    📍 {task.city}, {task.district}
                  </span>
                  <span style={styles.metaItem}>
                    📅 {formatDate(task.createdAt)}
                  </span>
                  <span style={styles.metaItem}>
                    🔄 Son Güncelleme: {formatDate(task.updatedAt)}
                  </span>
                </div>

                {task.photoUrl && (
                  <div style={styles.photoContainer}>
                    <img 
                      src={task.photoUrl} 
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
  stats: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  statBadge: {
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
  filterButtons: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  filterButton: {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'all 0.2s',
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
  },
  tasksList: {
    display: 'grid',
    gap: '1.5rem',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  },
  taskCard: {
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
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    gap: '1rem',
  },
  taskTitle: {
    margin: 0,
    fontSize: '1.1rem',
    color: '#2c3e50',
    flex: 1,
  },
  taskDescription: {
    margin: '0 0 1rem 0',
    color: '#7f8c8d',
    lineHeight: '1.5',
    fontSize: '0.95rem',
  },
  taskMeta: {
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

export default StaffTasks;

