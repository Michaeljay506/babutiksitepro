import { motion } from 'motion/react';
import { Search, CreditCard, Plane, PackageCheck } from 'lucide-react';

export default function WorkflowSection() {
  const steps = [
    {
      id: 1,
      title: 'Recherche les produits',
      desc: 'Nous sourçons pour vous les meilleurs articles sur Alibaba, Taobao et Pinduoduo.',
      icon: <Search size={32} />,
    },
    {
      id: 2,
      title: 'Faire le paiement',
      desc: 'Transactions sécurisées et simplifiées pour vos achats internationaux.',
      icon: <CreditCard size={32} />,
    },
    {
      id: 3,
      title: 'Commander le produit',
      desc: 'Nous gérons toute la logistique de commande auprès des fournisseurs.',
      icon: <Plane size={32} />,
    },
    {
      id: 4,
      title: 'Livraison à domicile',
      desc: 'Réceptionnez vos colis en toute sécurité partout en RDC.',
      icon: <PackageCheck size={32} />,
    },
  ];

  return (
    <section id="workflow" className="py-32 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-[var(--accent-start)] opacity-5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 space-y-4">
          <motion.span 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-[var(--accent-start)] font-bold text-sm tracking-[0.3em] uppercase"
          >
            Notre Processus
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold"
          >
            COMMENT ÇA <span className="text-gradient">MARCHE</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--border-glass)] to-transparent -translate-y-1/2 z-0" />

          {steps.map((step, i) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              className="glass-card p-10 flex flex-col items-center text-center group relative z-10"
            >
              <div className="w-20 h-20 bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:border-[var(--accent-start)] transition-all duration-500 shadow-inner">
                <div className="text-[var(--accent-start)] group-hover:rotate-[360deg] transition-transform duration-700">
                  {step.icon}
                </div>
              </div>
              
              <div className="absolute -top-4 -left-4 w-12 h-12 glass rounded-full flex items-center justify-center font-display font-bold text-xl text-[var(--accent-start)]">
                {step.id}
              </div>

              <h3 className="font-display font-bold text-xl mb-4 text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
