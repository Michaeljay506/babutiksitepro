import { motion } from 'motion/react';

interface BabutikLogoProps {
  className?: string;
  size?: number;
  animate?: boolean;
}

export default function BabutikLogo({ className = "", size = 48, animate = false }: BabutikLogoProps) {
  return (
    <motion.div
      initial={animate ? { scale: 0.8, opacity: 0.5 } : {}}
      animate={animate ? { 
        scale: [0.9, 1.1, 0.9],
        opacity: [0.7, 1, 0.7],
        rotate: [0, 5, -5, 0]
      } : {}}
      transition={animate ? { 
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      } : {}}
      className={`relative flex items-center justify-center bg-gradient-to-br from-[#FF4500] to-[#800000] rounded-xl shadow-[var(--accent-glow)] ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" className="w-2/3 h-2/3 text-white fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
        <text x="12" y="14" textAnchor="middle" fontSize="8" fontWeight="bold" fill="white" fontFamily="Orbitron">B</text>
      </svg>
    </motion.div>
  );
}
