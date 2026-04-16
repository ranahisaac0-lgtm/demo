import React from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { AuthProvider } from './components/auth/AuthContext';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { useAuth } from './components/auth/AuthContext';
import { Sidebar } from './components/Sidebar';

import { ResidentDashboard } from './components/dashboard/ResidentDashboard';
import { CollectorDashboard } from './components/dashboard/CollectorDashboard';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { OfficerDashboard } from './components/dashboard/OfficerDashboard';

function DashboardRedirect() {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-bg-sleek">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-sleek-blue border-t-transparent" />
        <p className="text-sm font-medium text-text-muted">Loading your workspace...</p>
      </div>
    </div>
  );

  if (!user) return <Navigate to="/login" />;
  
  return (
    <div className="flex-1 p-6 md:p-10 bg-bg-sleek min-h-screen">
      {user.role === 'resident' && <ResidentDashboard />}
      {user.role === 'collector' && <CollectorDashboard />}
      {user.role === 'admin' && <AdminDashboard />}
      {user.role === 'officer' && <OfficerDashboard />}
    </div>
  );
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-bg-sleek">
      <Sidebar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}

import { AboutPage } from './components/AboutPage';
import { NotificationManager } from './components/NotificationManager';

export default function App() {
  return (
    <AuthProvider>
      <NotificationManager />
      <Router>
        <div className="flex min-h-screen flex-col font-sans antialiased bg-bg-sleek">
          <Routes>
            <Route path="/dashboard/*" element={
              <DashboardLayout>
                <DashboardRedirect />
              </DashboardLayout>
            } />
            <Route path="*" element={
              <>
                <Navbar />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </main>
                <Footer />
              </>
            } />
          </Routes>
          <Toaster position="top-center" richColors />
        </div>
      </Router>
    </AuthProvider>
  );
}
