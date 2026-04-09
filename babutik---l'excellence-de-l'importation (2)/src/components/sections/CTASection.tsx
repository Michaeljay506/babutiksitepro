import { motion } from 'motion/react';
import { MessageCircle, ArrowRight } from 'lucide-react';

export default function CTASection() {
  return (
    <section id="contact" className="py-32 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative glass-card p-12 md:p-24 overflow-hidden rounded-[3rem]">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1920" 
              alt="Logistics" 
              className="w-full h-full object-cover opacity-20"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/80 to-transparent" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <motion.h2 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="text-4xl md:text-7xl font-display font-bold mb-8 leading-tight"
            >
              PRÊT À <span className="text-gradient">IMPORTER ?</span>
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-[var(--text-secondary)] text-lg md:text-xl mb-12"
            >
              Rejoignez des centaines de clients satisfaits. Nous gérons tout, de la commande à la livraison finale.
            </motion.p>

            <div className="flex flex-col gap-4 mb-12">
              <div className="flex items-center gap-4 text-[var(--text-primary)]">
                <div className="w-10 h-10 glass rounded-full flex items-center justify-center text-[var(--accent-start)]">
                  <MessageCircle size={20} />
                </div>
                <span className="text-xl font-display font-bold">+243 997 102 909</span>
              </div>
              <div className="flex items-center gap-4 text-[var(--text-primary)]">
                <div className="w-10 h-10 glass rounded-full flex items-center justify-center text-[var(--accent-start)]">
                  <MessageCircle size={20} />
                </div>
                <span className="text-xl font-display font-bold">+243 973 989 083</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6">
              <a 
                href="https://wa.me/243997102909"
                className="group px-10 py-5 bg-[var(--accent-gradient)] text-white rounded-full font-bold text-lg flex items-center justify-center gap-3 shadow-[var(--accent-glow)] hover:scale-105 transition-transform"
              >
                DÉMARRER MA COMMANDE
                <MessageCircle size={22} />
              </a>
              <a 
                href="#home"
                className="px-10 py-5 glass text-[var(--text-primary)] rounded-full font-bold text-lg flex items-center justify-center gap-3 hover:bg-white/5 transition-colors"
              >
                EN SAVOIR PLUS
                <ArrowRight size={22} />
              </a>
            </div>
          </div>

          {/* Decorative floating element */}
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="hidden lg:block absolute top-1/2 right-20 -translate-y-1/2 w-64 h-64 glass rounded-3xl rotate-12 border-[var(--accent-start)]/30"
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 bg-[var(--accent-gradient)] rounded-full blur-3xl opacity-20" />
              <span className="font-display font-bold text-6xl text-[var(--accent-start)] opacity-50">B</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
