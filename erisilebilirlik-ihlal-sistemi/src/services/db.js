import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';
import { db } from './firebase';

// ==================== USERS ====================

export const createUser = async (userData) => {
  const userRef = doc(db, 'users', userData.id);
  await setDoc(userRef, {
    ...userData,
    createdAt: serverTimestamp()
  });
  return userData;
};

export const getUserById = async (userId) => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    return { id: userSnap.id, ...userSnap.data() };
  }
  return null;
};

export const updateUser = async (userId, updates) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

export const getAllStaff = async () => {
  const q = query(
    collection(db, 'users'),
    where('role', 'in', ['Staff', 'Admin'])
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// ==================== VIOLATION CATEGORIES ====================

export const getViolationCategories = async () => {
  const categoriesRef = collection(db, 'violation_categories');
  const snapshot = await getDocs(categoriesRef);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const initializeCategories = async () => {
  const categories = [
    { name: 'Kaldırım rampası önü park', description: 'Kaldırım rampası önüne yapılan park ihlali' },
    { name: 'Engelli rampasının kapatılması', description: 'Engelli rampasının erişime kapatılması' },
    { name: 'Engelli park alanına uygunsuz park', description: 'Engelli park alanına izinsiz park edilmesi' },
    { name: 'Yaya geçidi önü park', description: 'Yaya geçidi önüne park edilmesi' },
    { name: 'Kaldırım üstü park', description: 'Kaldırım üzerine araç park edilmesi' }
  ];

  for (const category of categories) {
    await addDoc(collection(db, 'violation_categories'), category);
  }
};

// ==================== REPORTS ====================

export const createReport = async (reportData) => {
  const reportsRef = collection(db, 'reports');
  const docRef = await addDoc(reportsRef, {
    ...reportData,
    status: 'Yeni',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  // Log the creation action
  await addReportAction({
    reportId: docRef.id,
    userId: reportData.userId,
    actionType: 'StatusChange',
    description: 'Bildirim oluşturuldu - Durum: Yeni'
  });
  
  return docRef.id;
};

export const getReportById = async (reportId) => {
  const reportRef = doc(db, 'reports', reportId);
  const reportSnap = await getDoc(reportRef);
  
  if (reportSnap.exists()) {
    return { id: reportSnap.id, ...reportSnap.data() };
  }
  return null;
};

export const getReportsByUser = async (userId) => {
  try {
    console.log('🔍 getReportsByUser çağrıldı - userId:', userId);
    const q = query(
      collection(db, 'reports'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    console.log('📊 Firestore sorgusu oluşturuldu');
    const snapshot = await getDocs(q);
    console.log('✅ Firestore sorgusu tamamlandı - Sonuç sayısı:', snapshot.docs.length);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('❌ getReportsByUser hatası:', error);
    console.error('❌ Hata kodu:', error.code);
    console.error('❌ Hata mesajı:', error.message);
    throw error;
  }
};

export const getAllReports = async () => {
  const q = query(
    collection(db, 'reports'),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getReportsByStaff = async (staffId) => {
  const q = query(
    collection(db, 'reports'),
    where('assignedStaffId', '==', staffId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const updateReport = async (reportId, updates) => {
  const reportRef = doc(db, 'reports', reportId);
  await updateDoc(reportRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

export const assignReportToStaff = async (reportId, staffId, adminId) => {
  await updateReport(reportId, {
    assignedStaffId: staffId,
    status: 'EkipYönlendirildi'
  });
  
  await addReportAction({
    reportId,
    userId: adminId,
    actionType: 'Assignment',
    description: `Bildirim saha ekibine atandı`
  });
  
  await addReportAction({
    reportId,
    userId: adminId,
    actionType: 'StatusChange',
    description: 'Durum güncellendi: EkipYönlendirildi'
  });
};

export const updateReportStatus = async (reportId, status, userId, note = '') => {
  const updates = { status };
  
  if (status === 'Çözüldü') {
    updates.closedAt = serverTimestamp();
  }
  
  await updateReport(reportId, updates);
  
  await addReportAction({
    reportId,
    userId,
    actionType: 'StatusChange',
    description: `Durum güncellendi: ${status}${note ? ' - ' + note : ''}`
  });
};

export const addReportRating = async (reportId, score, comment) => {
  await updateReport(reportId, {
    satisfactionScore: score,
    satisfactionComment: comment
  });
};

// ==================== REPORT ACTIONS ====================

export const addReportAction = async (actionData) => {
  const actionsRef = collection(db, 'report_actions');
  await addDoc(actionsRef, {
    ...actionData,
    createdAt: serverTimestamp()
  });
};

export const getReportActions = async (reportId) => {
  const q = query(
    collection(db, 'report_actions'),
    where('reportId', '==', reportId),
    orderBy('createdAt', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const logVoiceCommand = async (reportId, userId, commandText) => {
  await addReportAction({
    reportId,
    userId,
    actionType: 'VoiceCommandUsed',
    description: `Sesli komut kullanıldı: ${commandText}`
  });
};

// ==================== ANALYTICS ====================

export const getReportStats = async () => {
  const reports = await getAllReports();
  
  const stats = {
    total: reports.length,
    byStatus: {},
    byCategory: {},
    avgResolutionTime: 0
  };
  
  // Count by status
  reports.forEach(report => {
    stats.byStatus[report.status] = (stats.byStatus[report.status] || 0) + 1;
  });
  
  // Count by category
  reports.forEach(report => {
    stats.byCategory[report.categoryId] = (stats.byCategory[report.categoryId] || 0) + 1;
  });
  
  // Calculate avg resolution time (in days)
  const resolvedReports = reports.filter(r => r.status === 'Çözüldü' && r.closedAt);
  if (resolvedReports.length > 0) {
    const totalTime = resolvedReports.reduce((sum, report) => {
      const created = report.createdAt?.toDate?.() || new Date(report.createdAt);
      const closed = report.closedAt?.toDate?.() || new Date(report.closedAt);
      const diffDays = (closed - created) / (1000 * 60 * 60 * 24);
      return sum + diffDays;
    }, 0);
    stats.avgResolutionTime = (totalTime / resolvedReports.length).toFixed(1);
  }
  
  return stats;
};

