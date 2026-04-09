import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Accueil', href: '/#home' },
    { name: 'Produits', href: '/#showroom' },
    { name: 'Process', href: '/#workflow' },
    { name: 'Contact', href: '/#contact' },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled ? 'py-4 bg-[var(--bg-primary)]/80 backdrop-blur-xl border-b border-[var(--border-glass)]' : 'py-6 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-12 h-12 bg-gradient-to-br from-[#FF4500] to-[#800000] rounded-xl flex items-center justify-center shadow-[var(--accent-glow)] group-hover:scale-110 transition-transform overflow-hidden">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-white fill-current" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
              <text x="12" y="14" textAnchor="middle" fontSize="8" fontWeight="bold" fill="white" fontFamily="Orbitron">B</text>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-2xl tracking-tighter text-[var(--text-primary)] leading-none">
              BABUTIK
            </span>
            <span className="text-[8px] uppercase tracking-[0.3em] text-[var(--accent-start)] font-bold">
              Import-Export
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.href}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-start)] transition-colors uppercase tracking-widest"
            >
              {link.name}
            </Link>
          ))}
          <a 
            href="https://wa.me/243997102909"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 bg-[var(--accent-gradient)] text-white rounded-full font-bold text-sm flex items-center gap-2 hover:scale-105 transition-transform shadow-[var(--accent-glow)]"
          >
            <ShoppingCart size={18} />
            COMMANDER
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden text-[var(--text-primary)]"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-[var(--bg-primary)] z-40 flex flex-col items-center justify-center gap-8 md:hidden"
          >
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-2xl font-display font-bold text-[var(--text-primary)] hover:text-[var(--accent-start)] transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <a 
              href="https://wa.me/243997102909"
              className="px-8 py-4 bg-[var(--accent-gradient)] text-white rounded-full font-bold text-lg flex items-center gap-2"
            >
              <ShoppingCart size={20} />
              COMMANDER
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
