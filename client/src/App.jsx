import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import Home from './pages/Home';
import ProjectDetails from './pages/ProjectDetails';
import CertificatesPage from './pages/CertificatesPage';
import CertificateDetails from './pages/CertificateDetails';

// Admin bundle is code-split: it only loads when /admin is visited.
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname !== '/') window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <PortfolioProvider>
      <AuthProvider>
        <ScrollToTop />
        <Navbar />
        <Suspense fallback={<main className="grid min-h-[70svh] place-items-center pt-24 text-muted">Loading…</main>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:key" element={<ProjectDetails />} />
            <Route path="/projects" element={<Navigate to="/#projects" replace />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/certificates/:id" element={<CertificateDetails />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Footer />
        <Chatbot />
      </AuthProvider>
    </PortfolioProvider>
  );
}
