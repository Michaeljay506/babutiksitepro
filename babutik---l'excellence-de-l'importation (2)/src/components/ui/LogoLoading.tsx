import { motion } from 'motion/react';
import BabutikLogo from './BabutikLogo';

interface LogoLoadingProps {
  message?: string;
  className?: string;
}

export default function LogoLoading({ message = "Chargement...", className = "" }: LogoLoadingProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-6 py-20 ${className}`}>
      <BabutikLogo size={80} animate />
      
      <div className="flex flex-col items-center gap-3">
        <h3 className="font-display font-bold text-xl tracking-tighter text-[var(--text-primary)] uppercase">
          BABUTIK
        </h3>
        <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-full h-full bg-[var(--accent-gradient)]"
          />
        </div>
        <p className="text-[var(--accent-start)] text-[10px] uppercase tracking-[0.3em] font-bold">
          {message}
        </p>
      </div>
    </div>
  );
}
