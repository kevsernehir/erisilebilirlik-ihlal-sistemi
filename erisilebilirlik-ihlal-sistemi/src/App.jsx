import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Setup from './pages/Setup';

// User pages
import UserReports from './pages/user/UserReports';
import NewReport from './pages/user/NewReport';
import ReportDetail from './pages/user/ReportDetail';

// Admin pages
import AdminReports from './pages/admin/AdminReports';
import AdminReportDetail from './pages/admin/AdminReportDetail';
import AdminStaff from './pages/admin/AdminStaff';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Staff pages
import StaffTasks from './pages/staff/StaffTasks';
import StaffTaskDetail from './pages/staff/StaffTaskDetail';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/setup" element={<Setup />} />
          
          {/* Home Route - Protected */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } 
          />

          {/* User Routes */}
          <Route 
            path="/user/reports" 
            element={
              <ProtectedRoute requiredRole="User">
                <UserReports />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/user/reports/new" 
            element={
              <ProtectedRoute requiredRole="User">
                <NewReport />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/user/reports/:id" 
            element={
              <ProtectedRoute requiredRole="User">
                <ReportDetail />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/reports" 
            element={
              <ProtectedRoute requiredRole="Admin">
                <AdminReports />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/reports/:id" 
            element={
              <ProtectedRoute requiredRole="Admin">
                <AdminReportDetail />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/staff" 
            element={
              <ProtectedRoute requiredRole="Admin">
                <AdminStaff />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/analytics" 
            element={
              <ProtectedRoute requiredRole="Admin">
                <AdminAnalytics />
              </ProtectedRoute>
            } 
          />

          {/* Staff Routes */}
          <Route 
            path="/staff/tasks" 
            element={
              <ProtectedRoute requiredRole="Staff">
                <StaffTasks />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/staff/tasks/:id" 
            element={
              <ProtectedRoute requiredRole="Staff">
                <StaffTaskDetail />
              </ProtectedRoute>
            } 
          />

          {/* 404 Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

