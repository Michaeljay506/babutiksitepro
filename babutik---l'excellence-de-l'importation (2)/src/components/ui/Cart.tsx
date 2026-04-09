import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { generateCartWhatsAppLink } from '../../lib/whatsapp';
import { useState, useEffect } from 'react';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (cart.length === 0 && !isOpen) return null;

  return (
    <>
      {/* Floating Cart Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-[60] w-16 h-16 bg-[var(--accent-gradient)] rounded-full flex items-center justify-center text-white shadow-[var(--accent-glow)] group"
      >
        <ShoppingCart size={28} />
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-[var(--bg-primary)]">
            {totalItems}
          </span>
        )}
      </motion.button>

      {/* Cart Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
            />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-[var(--bg-primary)] border-l border-[var(--border-glass)] shadow-2xl z-[80] flex flex-col"
            >
              {/* Header */}
              <div className="p-6 border-b border-[var(--border-glass)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[var(--accent-start)]/20 rounded-xl flex items-center justify-center text-[var(--accent-start)]">
                    <ShoppingCart size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-bold">VOTRE PANIER</h2>
                    <p className="text-xs text-[var(--text-secondary)] uppercase tracking-widest">{totalItems} ARTICLES</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                    <ShoppingCart size={48} className="text-[var(--text-secondary)]" />
                    <p className="text-[var(--text-secondary)]">Votre panier est vide</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex gap-4 group">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-black/20 flex-shrink-0">
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-sm line-clamp-1">{item.name}</h3>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">$ {item.price.toLocaleString()} USD</p>
                        
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg p-1">
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-6 h-6 flex items-center justify-center hover:bg-white/5 rounded"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center hover:bg-white/5 rounded"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-xs font-bold ml-auto">$ {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              {cart.length > 0 && (
                <div className="p-6 border-t border-[var(--border-glass)] bg-[var(--bg-secondary)]/50 space-y-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-secondary)] font-bold text-sm">SOUS-TOTAL</span>
                    <span className="text-2xl font-display font-bold text-gradient">$ {totalPrice.toLocaleString()} USD</span>
                  </div>
                  
                  <div className="space-y-3">
                    <a 
                      href={generateCartWhatsAppLink(cart, '+243997102909')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#25D366] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform shadow-xl"
                    >
                      <ShoppingCart size={20} />
                      COMMANDER VIA WHATSAPP
                    </a>
                    <button 
                      onClick={clearCart}
                      className="w-full py-3 text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest hover:text-red-500 transition-colors"
                    >
                      VIDER LE PANIER
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-center text-[var(--text-secondary)] uppercase tracking-widest">
                    Les frais de livraison seront calculés sur WhatsApp
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
