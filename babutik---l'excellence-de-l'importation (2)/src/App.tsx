/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState, Component, ErrorInfo, ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import LoadingScreen from './components/ui/LoadingScreen';
import Cart from './components/ui/Cart';
import { Toaster } from 'sonner';

// Error Boundary Component
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0705] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-3xl font-display font-bold text-white mb-4">OUPS ! UNE ERREUR EST SURVENUE</h1>
          <p className="text-[#A89880] mb-8 max-w-md">
            L'application a rencontré un problème inattendu. Veuillez rafraîchir la page ou contacter le support.
          </p>
          <pre className="bg-black/50 p-4 rounded-xl text-red-500 text-xs font-mono mb-8 max-w-full overflow-auto">
            {this.state.error?.message}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-gradient-to-r from-[#FF4500] to-[#800000] text-white rounded-full font-bold"
          >
            RECHARGER LA PAGE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // No artificial delay
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <div className="relative min-h-screen">
          <Toaster position="top-right" theme="dark" richColors />
          <AnimatePresence>
            {isLoading && <LoadingScreen />}
          </AnimatePresence>

          <Navbar />
          
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/login" element={<AdminLogin />} />
            </Routes>
          </main>

          <Footer />
          <Cart />
        </div>
      </Router>
    </ErrorBoundary>
  );
}
