import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useVoiceControlContext } from '../../contexts/VoiceControlContext';
import { createReport, getViolationCategories } from '../../services/db';
import { uploadReportPhoto, validateImageFile } from '../../services/storage';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ttsService from '../../utils/tts';

// Inner component that uses VoiceControlContext
const NewReportContent = () => {
  const { currentUser } = useAuth();
  const { registerCommandHandler, isSupported } = useVoiceControlContext();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const hasAnnouncedRef = useRef(false);
  const submitButtonRef = useRef(null);
  
  const [formData, setFormData] = useState({
    categoryId: '',
    description: '',
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    addressText: '',
  });

  // Register voice command handler for this page
  useEffect(() => {
    console.log('📝 NewReport: Handler kaydediliyor...');
    console.log('📦 Mevcut kategoriler:', categories.length);
    
    const handleFormCommands = ({ type, command }) => {
      console.log('📝 NewReport handler çağrıldı:', { type, command });
      
      // "gönder" komutu için submit tipini de kontrol et
      if (type === 'submit') {
        console.log('🎤 Submit komutu algılandı, form gönderiliyor...');
        if (submitButtonRef.current) {
          submitButtonRef.current.click();
          ttsService.speak('Form gönderiliyor').catch(() => {});
        }
        return true;
      }
      
      if (type !== 'custom') return false;
      
      // "ihlal türü" veya "kategori"
      if (command.includes('ihlal türü') || command.includes('kategori')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else if (command.includes('ihlal türü')) {
          value = command.replace('ihlal türü', '').trim();
        } else if (command.includes('kategori')) {
          value = command.replace('kategori', '').trim();
        }
        
        if (value) {
          console.log('🔍 Kategori arıyor:', value, 'Kategoriler:', categories.map(c => c.name));
          const matchedCategory = categories.find(cat => {
            const catNameLower = cat.name.toLowerCase();
            const valueLower = value.toLowerCase();
            return catNameLower.includes(valueLower) || valueLower.includes(catNameLower);
          });
          
          if (matchedCategory) {
            console.log('✅ Kategori bulundu:', matchedCategory.name);
            setFormData(prev => ({ ...prev, categoryId: matchedCategory.id }));
            ttsService.speak(`${matchedCategory.name} seçildi`).catch(() => {});
          } else {
            console.log('⚠️ Kategori bulunamadı');
            ttsService.speak('Kategori bulunamadı').catch(() => {});
          }
        }
        return true;
      }
      
      // "açıklama"
      if (command.includes('açıklama')) {
        let value = command.includes(':') 
          ? command.split(':')[1]?.trim() 
          : command.replace('açıklama', '').trim();
        if (value) {
          setFormData(prev => ({ ...prev, description: value }));
          ttsService.speak('Açıklama eklendi').catch(() => {});
        }
        return true;
      }
      
      // "il" veya "şehir"
      if (command.includes('il') && !command.includes('ilçe')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else if (command.includes('il')) {
          value = command.replace('il', '').trim();
        }
        if (value) {
          setFormData(prev => ({ ...prev, city: value }));
          ttsService.speak(`İl ${value} olarak ayarlandı`).catch(() => {});
        }
        return true;
      }
      
      // "ilçe"
      if (command.includes('ilçe')) {
        let value = command.includes(':') 
          ? command.split(':')[1]?.trim() 
          : command.replace('ilçe', '').trim();
        if (value) {
          setFormData(prev => ({ ...prev, district: value }));
          ttsService.speak(`İlçe ${value} olarak ayarlandı`).catch(() => {});
        }
        return true;
      }
      
      // "mahalle"
      if (command.includes('mahalle')) {
        let value = command.includes(':') 
          ? command.split(':')[1]?.trim() 
          : command.replace('mahalle', '').trim();
        if (value) {
          setFormData(prev => ({ ...prev, neighborhood: value }));
          ttsService.speak(`Mahalle ${value} olarak ayarlandı`).catch(() => {});
        }
        return true;
      }
      
      // "sokak" veya "cadde"
      if (command.includes('sokak') || command.includes('cadde')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else if (command.includes('sokak')) {
          value = command.replace('sokak', '').trim();
        } else if (command.includes('cadde')) {
          value = command.replace('cadde', '').trim();
        }
        if (value) {
          setFormData(prev => ({ ...prev, street: value }));
          ttsService.speak('Sokak bilgisi eklendi').catch(() => {});
        }
        return true;
      }
      
      // "adres" veya "açık adres" (en sona koyduk ki diğer komutlarla karışmasın)
      if (command.includes('açık adres') || command.includes('adres')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else if (command.includes('açık adres')) {
          value = command.replace('açık adres', '').trim();
        } else if (command.includes('adres')) {
          value = command.replace('adres', '').trim();
        }
        if (value) {
          setFormData(prev => ({ ...prev, addressText: value }));
          ttsService.speak('Adres eklendi').catch(() => {});
        }
        return true;
      }
      
      // "gönder"
      if (command === 'gönder') {
        console.log('🎤 Sesli komut: Form gönderiliyor...');
        console.log('🎯 Submit button ref:', submitButtonRef.current);
        
        if (submitButtonRef.current) {
          submitButtonRef.current.click();
          ttsService.speak('Form gönderiliyor').catch(() => {});
        } else {
          console.error('❌ Submit button bulunamadı');
          ttsService.speak('Form gönderilemiyor').catch(() => {});
        }
        return true;
      }
      
      return false;
    };
    
    const unregister = registerCommandHandler(handleFormCommands, 'NewReport');
    return () => unregister();
  }, [registerCommandHandler, categories]);

  useEffect(() => {
    loadCategories();
    // Sadece bir kere sesli bildirim yap (StrictMode için)
    if (!hasAnnouncedRef.current) {
      hasAnnouncedRef.current = true;
      ttsService.speak('Yeni bildirim oluşturma ekranındasınız').catch(() => {});
    }
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getViolationCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
      setError('Kategoriler yüklenirken bir hata oluştu');
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error);
      ttsService.speak(validation.error);
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError('');
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.categoryId) {
      errors.push('Kategori');
    }
    if (!formData.description) {
      errors.push('Açıklama');
    }
    if (!formData.city) {
      errors.push('İl');
    }
    if (!formData.district) {
      errors.push('İlçe');
    }
    if (!formData.addressText) {
      errors.push('Açık Adres');
    }

    if (errors.length > 0) {
      return `Eksik alanlar: ${errors.join(', ')}`;
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('📝 handleSubmit çağrıldı');
    setError('');

    const validationError = validateForm();
    if (validationError) {
      console.log('❌ Validasyon hatası:', validationError);
      setError(validationError);
      ttsService.speak(validationError);
      return;
    }

    console.log('✅ Validasyon başarılı, form gönderiliyor...');
    setLoading(true);

    try {
      // First create the report without photo
      const reportData = {
        userId: currentUser.uid,
        categoryId: formData.categoryId,
        description: formData.description,
        city: formData.city,
        district: formData.district,
        neighborhood: formData.neighborhood || '',
        street: formData.street || '',
        addressText: formData.addressText,
        lat: null,
        lng: null,
      };

      const reportId = await createReport(reportData);
      console.log('✅ Bildirim oluşturuldu, ID:', reportId);

      // If photo exists, upload it
      if (photoFile) {
        try {
          console.log('📸 Fotoğraf yükleniyor...');
          const { photoUrl, photoPath } = await uploadReportPhoto(reportId, photoFile);
          // Update report with photo URL and path
          await import('../../services/db').then(db => 
            db.updateReport(reportId, { photoUrl, photoPath })
          );
          console.log('✅ Fotoğraf yüklendi');
        } catch (photoError) {
          console.error('❌ Fotoğraf yükleme hatası:', photoError);
          // Continue even if photo upload fails
        }
      }

      console.log('🎉 İşlem tamamlandı, yönlendiriliyor...');
      await ttsService.speak('Bildirim başarıyla gönderildi');
      navigate('/user/reports');
    } catch (error) {
      console.error('Error creating report:', error);
      setError('Bildirim oluşturulurken bir hata oluştu');
      ttsService.speak('Bildirim oluşturulurken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCategories) {
    return <LoadingSpinner message="Yükleniyor..." />;
  }

  return (
      <div style={styles.container}>
        <h1 style={styles.title}>Yeni Bildirim Oluştur</h1>

        {isSupported && (
          <div style={styles.voiceHint}>
            <p><strong>💡 Sesli Komut İpuçları:</strong></p>
            <ul style={{ margin: '0.5rem 0 0 1.5rem', lineHeight: '1.8' }}>
              <li>"ihlal türü yaya geçidi önü park"</li>
              <li>"açıklama araç park etmiş"</li>
              <li>"il İstanbul" veya "ilçe Kadıköy"</li>
              <li>"mahalle Moda" veya "sokak Bahariye Caddesi"</li>
              <li>"açık adres 15 numaralı bina önü"</li>
              <li>"gönder" (formu göndermek için)</li>
            </ul>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', opacity: 0.8 }}>
              💬 Doğal konuşabilirsiniz, iki nokta üst üste (:) kullanmanıza gerek yok!
            </p>
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>İhlal Türü *</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="">Seçiniz...</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Açıklama *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              style={styles.textarea}
              placeholder="İhlal hakkında detaylı bilgi veriniz..."
            />
          </div>

          <div style={styles.photoUpload}>
            <label style={styles.label}>Fotoğraf (Opsiyonel, max 5MB)</label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handlePhotoChange}
              style={styles.fileInput}
            />
            {photoPreview && (
              <div style={styles.photoPreviewContainer}>
                <img src={photoPreview} alt="Önizleme" style={styles.photoPreview} />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview(null);
                  }}
                  style={styles.removePhotoBtn}
                >
                  Kaldır
                </button>
              </div>
            )}
          </div>

          <div style={styles.addressSection}>
            <h3 style={styles.sectionTitle}>Adres Bilgileri</h3>
            
            <div style={styles.row}>
              <div style={styles.formGroup}>
                <label style={styles.label}>İl *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="Örn: İstanbul"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>İlçe *</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="Örn: Kadıköy"
                />
              </div>
            </div>

            <div style={styles.row}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Mahalle</label>
                <input
                  type="text"
                  name="neighborhood"
                  value={formData.neighborhood}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Örn: Fenerbahçe"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Sokak</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Örn: Bağdat Caddesi"
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Açık Adres *</label>
              <textarea
                name="addressText"
                value={formData.addressText}
                onChange={handleChange}
                required
                rows="2"
                style={styles.textarea}
                placeholder="Detaylı adres bilgisi..."
              />
            </div>
          </div>

          <div style={styles.buttonGroup}>
            <button
              type="button"
              onClick={() => navigate('/user/reports')}
              style={styles.cancelButton}
              disabled={loading}
            >
              İptal
            </button>
            <button
              ref={submitButtonRef}
              type="submit"
              disabled={loading}
              style={{
                ...styles.submitButton,
                opacity: loading ? 0.6 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Gönderiliyor...' : 'Bildirim Gönder'}
            </button>
          </div>
        </form>
      </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  title: {
    margin: '0 0 1.5rem 0',
    color: '#2c3e50',
    fontSize: '2rem',
  },
  voiceHint: {
    backgroundColor: '#e8f4f8',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
    color: '#2c3e50',
  },
  error: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e74c3c',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  formGroup: {
    marginBottom: '1.5rem',
    flex: 1,
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#2c3e50',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box',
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
  photoUpload: {
    marginBottom: '1.5rem',
  },
  fileInput: {
    width: '100%',
    padding: '0.5rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
  },
  photoPreviewContainer: {
    marginTop: '1rem',
    position: 'relative',
    display: 'inline-block',
  },
  photoPreview: {
    maxWidth: '300px',
    maxHeight: '300px',
    borderRadius: '4px',
    display: 'block',
  },
  removePhotoBtn: {
    marginTop: '0.5rem',
    padding: '0.5rem 1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  addressSection: {
    marginTop: '2rem',
    paddingTop: '2rem',
    borderTop: '2px solid #ecf0f1',
  },
  sectionTitle: {
    margin: '0 0 1rem 0',
    color: '#2c3e50',
    fontSize: '1.3rem',
  },
  row: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
    marginTop: '2rem',
  },
  cancelButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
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
  },
};

// Wrapper component
const NewReport = () => {
  return (
    <Layout>
      <NewReportContent />
    </Layout>
  );
};

export default NewReport;

