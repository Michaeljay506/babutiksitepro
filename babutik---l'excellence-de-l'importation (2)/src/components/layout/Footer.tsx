import { motion } from 'motion/react';
import { Instagram, Facebook, MessageCircle, ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[var(--bg-secondary)] pt-20 pb-10 overflow-hidden">
      {/* Top Border Gradient */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-start)] to-transparent opacity-50" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
        {/* Brand */}
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[var(--accent-gradient)] rounded flex items-center justify-center">
              <span className="font-display font-bold text-white">B</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tighter">BABUTIK</span>
          </Link>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            L'excellence de l'importation de Dubaï et de Chine vers la RDC. Qualité, prestige et simplicité.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 glass flex items-center justify-center rounded-full hover:bg-[var(--accent-start)] transition-colors">
              <Instagram size={20} />
            </a>
            <a href="#" className="w-10 h-10 glass flex items-center justify-center rounded-full hover:bg-[var(--accent-start)] transition-colors">
              <Facebook size={20} />
            </a>
            <a href="https://wa.me/243997102909" className="w-10 h-10 glass flex items-center justify-center rounded-full hover:bg-[var(--accent-start)] transition-colors">
              <MessageCircle size={20} />
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="font-display font-bold text-sm mb-6 text-[var(--text-primary)]">Navigation</h4>
          <ul className="space-y-4 text-sm text-[var(--text-secondary)]">
            <li><Link to="/#home" className="hover:text-[var(--accent-start)] transition-colors">Accueil</Link></li>
            <li><Link to="/#showroom" className="hover:text-[var(--accent-start)] transition-colors">Produits</Link></li>
            <li><Link to="/#workflow" className="hover:text-[var(--accent-start)] transition-colors">Process</Link></li>
            <li><Link to="/#contact" className="hover:text-[var(--accent-start)] transition-colors">Contact</Link></li>
          </ul>
        </div>

        {/* Contacts */}
        <div>
          <h4 className="font-display font-bold text-sm mb-6 text-[var(--text-primary)]">Contact</h4>
          <ul className="space-y-4 text-sm text-[var(--text-secondary)]">
            <li>Kinshasa, RDC</li>
            <li>Dubaï, UAE</li>
            <li>Guangzhou, Chine</li>
            <li className="flex flex-col gap-1">
              <span className="text-[var(--accent-start)] font-bold">+243 997 102 909</span>
              <span className="text-[var(--accent-start)] font-bold">+243 973 989 083</span>
            </li>
          </ul>
        </div>

        {/* Newsletter / CTA */}
        <div>
          <h4 className="font-display font-bold text-sm mb-6 text-[var(--text-primary)]">Restez informé</h4>
          <p className="text-xs text-[var(--text-secondary)] mb-4">Recevez nos dernières arrivées en exclusivité.</p>
          <div className="flex gap-2">
            <input 
              type="email" 
              placeholder="Votre email" 
              className="bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:border-[var(--accent-start)]"
            />
            <button className="bg-[var(--accent-gradient)] px-4 py-2 rounded-lg text-white font-bold text-sm">OK</button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-[var(--border-glass)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <p className="text-xs text-[var(--text-secondary)]">
            © 2025 Babutik — Tous droits réservés. Design by Excellence.
          </p>
          <Link to="/admin/login" className="text-[10px] text-[var(--text-secondary)]/30 hover:text-[var(--accent-start)] transition-colors uppercase tracking-widest font-bold">
            Espace Admin
          </Link>
        </div>
        <button 
          onClick={scrollToTop}
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent-start)] transition-colors"
        >
          Retour en haut
          <ArrowUp size={16} className="group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>
    </footer>
  );
}
