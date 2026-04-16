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
import { Menu, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    <div className="flex-1 p-4 md:p-10 bg-bg-sleek min-h-screen">
      {user.role === 'resident' && <ResidentDashboard />}
      {user.role === 'collector' && <CollectorDashboard />}
      {user.role === 'admin' && <AdminDashboard />}
      {user.role === 'officer' && <OfficerDashboard />}
    </div>
  );
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  if (loading) return null;
  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-bg-sleek">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-sidebar border-b border-sidebar-border sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className="bg-sleek-blue p-1.5 rounded-lg">
              <Trash2 className="text-white h-5 w-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white">EcoClean</span>
          </div>
          <Button variant="ghost" size="icon" className="text-white hover:bg-sidebar-accent" onClick={() => setIsSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </Button>
        </header>
        
        {children}
      </main>
    </div>
  );
}

import { AboutPage } from './components/AboutPage';
import { NotificationManager } from './components/NotificationManager';
import { VerificationBanner } from './components/VerificationBanner';

export default function App() {
  return (
    <AuthProvider>
      <NotificationManager />
      <Router>
        <div className="flex min-h-screen flex-col font-sans antialiased bg-bg-sleek">
          <VerificationBanner />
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
