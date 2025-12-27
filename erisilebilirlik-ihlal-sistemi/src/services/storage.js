import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Upload report photo to Firebase Storage
 */
export const uploadReportPhoto = async (reportId, file) => {
  try {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Geçersiz dosya formatı. Sadece JPG ve PNG dosyaları kabul edilir.');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      throw new Error('Dosya boyutu çok büyük. Maksimum 5MB yüklenebilir.');
    }

    // Create storage reference
    const fileExtension = file.name.split('.').pop();
    const storagePath = `reports/${reportId}/original.${fileExtension}`;
    const storageRef = ref(storage, storagePath);

    // Upload file
    const snapshot = await uploadBytes(storageRef, file);

    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return {
      photoUrl: downloadURL,
      photoPath: storagePath
    };
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

/**
 * Delete report photo from Firebase Storage
 */
export const deleteReportPhoto = async (photoPath) => {
  try {
    if (!photoPath) return;
    
    const storageRef = ref(storage, photoPath);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Delete error:', error);
    // Don't throw error if file doesn't exist
    if (error.code !== 'storage/object-not-found') {
      throw error;
    }
  }
};

/**
 * Validate image file before upload
 */
export const validateImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!file) {
    return { valid: false, error: 'Dosya seçilmedi' };
  }

  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Geçersiz dosya formatı. Sadece JPG ve PNG dosyaları kabul edilir.' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'Dosya boyutu çok büyük. Maksimum 5MB yüklenebilir.' };
  }

  return { valid: true };
};

