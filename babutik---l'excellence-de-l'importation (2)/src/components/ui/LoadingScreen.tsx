import { motion } from 'motion/react';
import BabutikLogo from './BabutikLogo';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] bg-[var(--bg-primary)] flex flex-col items-center justify-center">
      <BabutikLogo size={120} animate className="mb-8" />
      
      <div className="flex flex-col items-center gap-2">
        <h2 className="font-display font-bold text-3xl tracking-tighter text-[var(--text-primary)]">
          BABUTIK
        </h2>
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-full h-full bg-[var(--accent-gradient)]"
          />
        </div>
        <p className="text-[var(--accent-start)] text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
          Chargement de l'excellence...
        </p>
      </div>
    </div>
  );
}
