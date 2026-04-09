import { motion } from 'motion/react';
import { ChevronDown, ArrowRight, MessageCircle } from 'lucide-react';
import { letterAnimation, fadeUpStagger } from '../../lib/animations';

export default function HeroSection() {
  const fallbackImage = "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1920";

  return (
    <section id="home" className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-[#050505]">
      {/* Background Image with Ken Burns Effect */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[var(--bg-primary)] z-10" />
        <img 
          src={fallbackImage} 
          alt="Babutik Logistics" 
          className="w-full h-full object-cover scale-110 animate-[ken-burns_20s_infinite_alternate]"
        />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center mb-6"
        >
          <motion.span 
            variants={fadeUpStagger}
            className="text-[var(--text-secondary)] font-bold text-xs md:text-lg tracking-[0.2em] md:tracking-[0.4em] uppercase mb-2 md:mb-4"
          >
            Babutik vous aide à faire
          </motion.span>
          <div className="flex flex-wrap justify-center gap-x-[0.15em] md:gap-x-[0.2em]">
            {"L'ACHAT FACILE DEPUIS".split(" ").map((word, i) => (
              <div key={i} className="flex overflow-hidden">
                {word.split("").map((char, j) => (
                  <motion.span
                    key={j}
                    variants={letterAnimation}
                    transition={{ delay: (i * 5 + j) * 0.03 }}
                    className="font-display font-bold text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tighter text-[var(--text-primary)]"
                  >
                    {char}
                  </motion.span>
                ))}
              </div>
            ))}
          </div>
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="mt-2 md:mt-4"
          >
            <span className="font-display font-black text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter text-gradient leading-none block">
              CHINE
            </span>
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="text-[var(--text-secondary)] text-lg md:text-2xl font-medium mb-12 max-w-2xl mx-auto"
        >
          Sélections exclusives de Dubaï & Chine. Sourcing premium pour vos projets les plus ambitieux.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <a 
            href="#showroom"
            className="group relative px-8 py-4 bg-[var(--accent-gradient)] text-white rounded-full font-bold text-lg flex items-center gap-3 overflow-hidden shadow-[var(--accent-glow)] hover:scale-105 transition-transform"
          >
            <span className="relative z-10">DÉCOUVRIR NOS PRODUITS</span>
            <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </a>
          
          <a 
            href="https://wa.me/243997102909"
            className="px-8 py-4 glass text-[var(--text-primary)] rounded-full font-bold text-lg flex items-center gap-3 hover:bg-[var(--accent-start)]/10 transition-colors"
          >
            <MessageCircle size={20} className="text-[var(--accent-start)]" />
            NOUS CONTACTER
          </a>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[var(--text-secondary)] text-[10px] uppercase tracking-[0.3em] font-bold">Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown size={24} className="text-[var(--accent-start)]" />
        </motion.div>
      </motion.div>

      <style>{`
        @keyframes ken-burns {
          0% { transform: scale(1); }
          100% { transform: scale(1.2); }
        }
      `}</style>
    </section>
  );
}
