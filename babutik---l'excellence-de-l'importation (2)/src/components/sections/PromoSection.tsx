import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Tag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Promotion } from '../../types';

export default function PromoSection() {
  const [promo, setPromo] = useState<Promotion | null>(null);

  useEffect(() => {
    const fetchPromo = async () => {
      const { data } = await supabase
        .from('promotions')
        .select('*')
        .eq('is_active', true)
        .single();
      
      if (data) setPromo(data);
    };
    fetchPromo();
  }, []);

  if (!promo) return null;

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="relative glass-card overflow-hidden flex flex-col md:flex-row items-center justify-between bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-primary)] min-h-[400px]"
        >
          {/* If there's an image, show it as background or main content */}
          {promo.image_url && (
            <div className="absolute inset-0 z-0">
              <img 
                src={promo.image_url} 
                alt="Promo" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
              {/* Only show gradient overlay if there is text to display */}
              {(promo.title || promo.description) && (
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-secondary)] via-[var(--bg-secondary)]/80 to-transparent" />
              )}
            </div>
          )}

          {/* Background Glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[var(--accent-start)] opacity-20 blur-[100px] z-0" />
          
          <div className="relative z-10 flex-1 p-12 space-y-6">
            {promo.subtitle && (
              <div className="flex items-center gap-2 text-[var(--accent-start)] font-bold text-sm tracking-widest uppercase">
                <Sparkles size={18} />
                {promo.subtitle}
              </div>
            )}
            {promo.title && (
              <h2 className="text-4xl md:text-5xl font-display font-bold leading-tight uppercase">
                {promo.title}
              </h2>
            )}
            {promo.description && (
              <p className="text-[var(--text-secondary)] text-lg max-w-xl">
                {promo.description}
              </p>
            )}
            {promo.code && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 glass rounded-full text-[var(--accent-start)] font-bold">
                  <Tag size={16} />
                  CODE: {promo.code}
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10 p-12">
            <a 
              href={`https://wa.me/${promo.whatsapp_number?.replace(/\+/g, '') || '243997102909'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group px-10 py-5 bg-[var(--accent-gradient)] text-white rounded-full font-bold text-lg flex items-center gap-3 shadow-[var(--accent-glow)] hover:scale-105 transition-transform"
            >
              {promo.button_text || 'EN PROFITER'}
              <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
