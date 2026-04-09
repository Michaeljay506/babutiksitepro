import { motion } from 'motion/react';
import { useState } from 'react';

const PartnerLogo = ({ partner, className }: { partner: { name: string, logo: string }, className?: string }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="group relative flex flex-col items-center">
      {!hasError ? (
        <img 
          src={partner.logo} 
          alt={partner.name} 
          onError={() => setHasError(true)}
          className={className}
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="text-xl font-display font-bold text-[var(--text-secondary)] group-hover:text-white transition-colors">
          {partner.name}
        </span>
      )}
    </div>
  );
};

export default function PartnersSection() {
  const partners = [
    { name: 'Alibaba', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Alibaba-Group-Logo.svg/1200px-Alibaba-Group-Logo.svg.png' },
    { name: 'Taobao', logo: 'https://www.vectorlogo.zone/logos/taobao/taobao-ar21.svg' },
    { name: 'Pinduoduo', logo: 'https://www.vectorlogo.zone/logos/pinduoduo/pinduoduo-ar21.svg' },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center">
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-[var(--text-secondary)] text-[10px] uppercase tracking-[0.5em] font-bold mb-12"
          >
            Nos plateformes partenaires
          </motion.p>
          
          <div className="flex flex-col items-center gap-12">
            {/* Main Partner: Alibaba */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <PartnerLogo 
                partner={partners[0]} 
                className="h-12 md:h-16 object-contain grayscale brightness-[1.8] group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-500 group-hover:scale-110"
              />
            </motion.div>

            {/* Secondary Partners: Taobao & Pinduoduo */}
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24">
              {partners.slice(1).map((partner, i) => (
                <motion.div
                  key={partner.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: (i + 1) * 0.2 }}
                  viewport={{ once: true }}
                >
                  <PartnerLogo 
                    partner={partner} 
                    className="h-8 md:h-10 object-contain grayscale brightness-[1.8] group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-500 group-hover:scale-110"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Decorative Line */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2/3 h-[1px] bg-gradient-to-r from-transparent via-[var(--border-glass)] to-transparent" />
    </section>
  );
}
