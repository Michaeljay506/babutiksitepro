import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Globe, Package, Search, AlertCircle, X, ChevronLeft, ChevronRight, Plus, Minus, Check, MessageCircle } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { Product, ProductCategory } from '../../types';
import { generateWhatsAppLink } from '../../lib/whatsapp';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { toast } from 'sonner';
import LogoLoading from '../ui/LogoLoading';

export default function ShowroomSection() {
  const { category, setCategory, addToCart } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedToCartId, setAddedToCartId] = useState<string | null>(null);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const images = selectedProduct?.images && selectedProduct.images.length > 0 
      ? selectedProduct.images 
      : [selectedProduct?.image_url];
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const images = selectedProduct?.images && selectedProduct.images.length > 0 
      ? selectedProduct.images 
      : [selectedProduct?.image_url];
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAddToCart = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    addToCart(product, quantity);
    setAddedToCartId(product.id);
    toast.success(`${product.name} ajouté au panier`, {
      description: "Vous pouvez continuer vos achats ou passer commande.",
      icon: <ShoppingCart className="text-green-500" />,
    });
    
    setTimeout(() => setAddedToCartId(null), 2000);
  };

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      return;
    }

    const fetchProducts = async () => {
      if (!isSupabaseConfigured()) {
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      setError(null);
      try {
        const { data, error: supabaseError } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (supabaseError) {
          console.error('Supabase error:', supabaseError);
          setError("Impossible de charger les produits. Vérifiez votre connexion.");
          setIsLoading(false);
          return;
        }
        
        if (data) {
          setProducts(data);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError("Une erreur inattendue est survenue.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();

    // Real-time subscription
    const channel = supabase
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          fetchProducts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);  useEffect(() => {
    if (selectedProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedProduct]);

  const featuredCategories = [
    { id: 'electronics', name: 'ÉLECTRONIQUE & TECH 📱' },
    { id: 'cars', name: 'AUTOMOBILE DE LUXE 🚗' },
    { id: 'fashion', name: 'MODE & ACCESSOIRES 👕' },
  ];

  const otherCategories = ['beauty', 'home', 'other'];

  const featuredIds = featuredCategories.map(c => c.id);

  const getProductsByCategory = (catId: string) => {
    return products.filter(p => p.category === catId && p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  };

  const ProductCard = ({ product }: { product: Product }) => {
    const [localQuantity, setLocalQuantity] = useState(1);
    
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        onClick={() => {
          setSelectedProduct(product);
          setCurrentImageIndex(0);
          setQuantity(1);
        }}
        className="glass-card group flex flex-col overflow-hidden cursor-pointer hover:border-[var(--accent-start)] transition-all duration-500 hover:shadow-[var(--accent-glow)]"
      >
        {/* Image Container */}
        <div className="relative aspect-[4/5] overflow-hidden">
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
            referrerPolicy="no-referrer"
          />
          
          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
            <div className="glass-dark px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
              <Globe size={10} className="text-[var(--accent-start)]" />
              <span className="text-[9px] font-black uppercase tracking-widest text-white">
                {product.origin === 'dubai' ? 'DUBAÏ' : 'CHINE'}
              </span>
            </div>
            <div className="bg-[var(--accent-gradient)] px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-white shadow-lg">
              PREMIUM
            </div>
          </div>
          
          {/* Quick Add Overlay (Desktop) */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product, localQuantity);
                setAddedToCartId(product.id);
                toast.success(`${product.name} ajouté au panier`);
                setTimeout(() => setAddedToCartId(null), 2000);
              }}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all transform translate-y-4 group-hover:translate-y-0 shadow-2xl ${
                addedToCartId === product.id ? 'bg-green-500 text-white' : 'bg-white text-black hover:bg-[var(--accent-start)] hover:text-white'
              }`}
            >
              {addedToCartId === product.id ? <Check size={24} /> : <ShoppingCart size={24} />}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 md:p-6 flex flex-col flex-1 gap-2 md:gap-3 bg-gradient-to-b from-transparent to-black/20">
          <div className="space-y-1">
            <div className="text-[8px] md:text-[9px] font-bold text-[var(--accent-start)] uppercase tracking-[0.2em] mb-0.5 md:mb-1">
              {product.category === 'electronics' ? 'Électronique' : 
               product.category === 'cars' ? 'Automobile' : 
               product.category === 'fashion' ? 'Mode' : 
               product.category === 'beauty' ? 'Beauté' : 
               product.category === 'home' ? 'Maison' : 'Collection'}
            </div>
            <h3 className="font-display font-bold text-xs md:text-xl text-[var(--text-primary)] group-hover:text-[var(--accent-start)] transition-colors line-clamp-2 leading-tight">
              {product.name}
            </h3>
          </div>

          <div className="mt-auto space-y-3">
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <span className="text-xs md:text-xl font-display font-bold text-white">
                ${product.price.toLocaleString()}
              </span>
              <div className="text-[8px] font-bold text-[var(--text-secondary)] uppercase tracking-widest flex items-center gap-1">
                <Package size={10} />
                <span>RDC</span>
              </div>
            </div>

            {/* Quick Quantity & Actions */}
            <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between bg-white/5 rounded-lg p-1 border border-white/5">
                <button 
                  onClick={() => setLocalQuantity(Math.max(1, localQuantity - 1))}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-md transition-colors text-white"
                >
                  <Minus size={12} />
                </button>
                <span className="text-[10px] font-bold text-white">{localQuantity}</span>
                <button 
                  onClick={() => setLocalQuantity(localQuantity + 1)}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-md transition-colors text-white"
                >
                  <Plus size={12} />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => {
                    addToCart(product, localQuantity);
                    setAddedToCartId(product.id);
                    toast.success(`${product.name} ajouté au panier`, {
                      description: "Vous pouvez continuer vos achats ou passer commande.",
                      icon: <ShoppingCart className="text-green-500" />,
                    });
                    setTimeout(() => setAddedToCartId(null), 2000);
                  }}
                  className={`py-2 rounded-lg font-black text-[8px] uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${
                    addedToCartId === product.id ? 'bg-green-500 text-white' : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                  }`}
                >
                  {addedToCartId === product.id ? <Check size={12} /> : <ShoppingCart size={12} />}
                  <span>PANIER</span>
                </button>

                <a 
                  href={generateWhatsAppLink(product, '+243997102909', localQuantity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 bg-[#25D366] text-white rounded-lg font-black text-[8px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-transform shadow-lg"
                >
                  <MessageCircle size={12} />
                  <span>COMMANDER</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <section id="showroom" className="py-32 relative overflow-hidden">
      {/* Premium Background Elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[var(--accent-start)]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[var(--accent-end)]/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 md:mb-24">
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-12 h-[2px] bg-[var(--accent-start)]" />
              <span className="text-[var(--accent-start)] font-bold text-xs tracking-[0.4em] uppercase">
                Marketplace de Prestige
              </span>
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-5xl lg:text-7xl font-display font-bold tracking-tighter leading-none"
            >
              L'EXCELLENCE <br /> <span className="text-gradient">BABUTIK</span>
            </motion.h2>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] group-focus-within:text-[var(--accent-start)] transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher un article d'exception..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-glass)] rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:border-[var(--accent-start)] text-sm transition-all focus:shadow-[var(--accent-glow)]"
            />
          </div>
        </div>

        {!isSupabaseConfigured() ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-display font-bold text-[var(--text-primary)]">Configuration Requise</h3>
              <p className="text-[var(--text-secondary)] max-w-md mx-auto">
                Veuillez configurer vos clés Supabase dans les secrets du projet pour afficher les produits.
              </p>
            </div>
          </div>
        ) : isLoading ? (
          <LogoLoading message="Immersion dans la collection..." />
        ) : error ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-display font-bold text-[var(--text-primary)]">Erreur de chargement</h3>
              <p className="text-[var(--text-secondary)] max-w-md mx-auto">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 glass rounded-full text-xs font-bold uppercase hover:bg-white/5"
              >
                Réessayer
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-40">
            {/* Main Collection Section */}
            <div className="space-y-16">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="space-y-2">
                  <h3 className="text-3xl md:text-5xl font-display font-bold uppercase tracking-tighter">SÉLECTION <span className="text-gradient">PRESTIGE</span></h3>
                  <p className="text-[var(--text-secondary)] text-sm md:text-base font-medium">Découvrez l'intégralité de notre catalogue importé avec soin.</p>
                </div>
                
                <div className="flex flex-wrap bg-[var(--bg-secondary)]/50 backdrop-blur-md p-1.5 rounded-2xl border border-[var(--border-glass)] gap-1">
                  {(['all', 'electronics', 'cars', 'fashion', 'beauty', 'home', 'other'] as ProductCategory[]).map((catId) => (
                    <button
                      key={catId}
                      onClick={() => setCategory(catId)}
                      className={`px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
                        category === catId 
                          ? 'bg-[var(--accent-gradient)] text-white shadow-[var(--accent-glow)] scale-105' 
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
                      }`}
                    >
                      {catId === 'all' ? 'TOUT' : 
                       catId === 'electronics' ? 'TECH' : 
                       catId === 'cars' ? 'AUTO' : 
                       catId === 'fashion' ? 'MODE' : 
                       catId === 'beauty' ? 'BEAUTÉ' : 
                       catId === 'home' ? 'MAISON' : 'DIVERS'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-10">
                <AnimatePresence mode="popLayout">
                  {products
                    .filter(p => {
                      const matchesFilter = category === 'all' || p.category === category;
                      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
                      return matchesFilter && matchesSearch;
                    })
                    .map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))
                  }
                </AnimatePresence>
              </div>
              
              {products.filter(p => (category === 'all' || p.category === category) && p.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                <div className="py-32 text-center text-[var(--text-secondary)] glass-card rounded-3xl border-dashed border-2">
                  <Package className="mx-auto mb-4 opacity-20" size={48} />
                  <p className="font-display font-bold text-xl">Aucun article ne correspond à votre recherche.</p>
                  <button onClick={() => {setCategory('all'); setSearchTerm('');}} className="mt-4 text-[var(--accent-start)] font-bold text-xs uppercase tracking-widest hover:underline">Réinitialiser les filtres</button>
                </div>
              )}
            </div>

            {/* Featured Focus Sections */}
            {featuredCategories.some(cat => getProductsByCategory(cat.id).length > 0) && (
              <div className="pt-32 border-t border-[var(--border-glass)] space-y-32">
                <div className="text-center space-y-6 mb-24">
                  <span className="text-[var(--accent-start)] font-bold text-xs tracking-[0.5em] uppercase">Exploration Thématique</span>
                  <h3 className="text-4xl md:text-7xl font-display font-bold uppercase tracking-tighter">NOS <span className="text-gradient">UNIVERS</span> DÉDIÉS</h3>
                  <p className="text-[var(--text-secondary)] max-w-2xl mx-auto text-sm md:text-lg leading-relaxed">
                    Une immersion totale dans les catégories qui font la renommée de Babutik. Qualité, authenticité et prestige garantis.
                  </p>
                </div>

                {featuredCategories.map((cat) => {
                  const catProducts = getProductsByCategory(cat.id);
                  if (catProducts.length === 0) return null;
                  
                  return (
                    <div key={cat.id} className="space-y-12">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className="w-16 h-16 bg-[var(--accent-gradient)] rounded-2xl flex items-center justify-center text-white shadow-lg">
                            <Globe size={32} />
                          </div>
                          <h4 className="text-2xl md:text-4xl font-display font-bold uppercase tracking-tight">{cat.name}</h4>
                        </div>
                        <div className="hidden md:block h-[1px] flex-1 mx-12 bg-gradient-to-r from-[var(--border-glass)] to-transparent" />
                        <button 
                          onClick={() => {
                            setCategory(cat.id as ProductCategory);
                            document.getElementById('showroom')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-start)] hover:text-white transition-colors"
                        >
                          Voir tout →
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-10">
                        {catProducts.slice(0, 4).map(product => (
                          <ProductCard key={product.id} product={product} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl glass-card overflow-hidden flex flex-col md:flex-row h-[100dvh] md:h-auto md:max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-[110] p-2 glass rounded-full text-white hover:bg-white/10 shadow-2xl"
              >
                <X size={24} />
              </button>

              {/* Gallery */}
              <div className="relative w-full md:w-3/5 bg-black flex items-center justify-center group/gallery shrink-0 h-[40vh] md:h-auto">
                <motion.img 
                  key={currentImageIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  src={(selectedProduct.images && selectedProduct.images.length > 0) ? selectedProduct.images[currentImageIndex] : selectedProduct.image_url} 
                  alt={selectedProduct.name}
                  className="w-full h-full object-contain"
                />
                
                {selectedProduct.images && selectedProduct.images.length > 1 && (
                  <>
                    <button 
                      onClick={prevImage}
                      className="absolute left-4 p-2 glass rounded-full text-white md:opacity-0 md:group-hover/gallery:opacity-100 transition-opacity z-20"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button 
                      onClick={nextImage}
                      className="absolute right-4 p-2 glass rounded-full text-white md:opacity-0 md:group-hover/gallery:opacity-100 transition-opacity z-20"
                    >
                      <ChevronRight size={24} />
                    </button>
                    
                    {/* Dots */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
                      <div className="flex gap-2">
                        {selectedProduct.images.map((_, i) => (
                          <button 
                            key={i}
                            onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i); }}
                            className={`w-2 h-2 rounded-full transition-all ${
                              i === currentImageIndex ? 'bg-[var(--accent-start)] w-6' : 'bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-black text-white glass px-2 py-1 rounded-md">
                        {currentImageIndex + 1} / {selectedProduct.images.length}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Info */}
              <div className="w-full md:w-2/5 flex flex-col bg-[var(--bg-primary)] h-full overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 custom-scrollbar">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-[var(--accent-start)] font-bold text-[10px] uppercase tracking-[0.2em]">
                        <Globe size={12} />
                        {selectedProduct.origin === 'dubai' ? 'Importation Dubaï' : 'Importation Chine'}
                      </div>
                      <div className="px-3 py-1 bg-white/5 rounded-full text-[9px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                        {selectedProduct.category === 'electronics' ? 'Électronique' : 
                         selectedProduct.category === 'cars' ? 'Voitures' : 
                         selectedProduct.category === 'fashion' ? 'Mode' : 
                         selectedProduct.category === 'beauty' ? 'Beauté' : 
                         selectedProduct.category === 'home' ? 'Maison' : 
                         selectedProduct.category === 'other' ? 'Autre' : 'Divers'}
                      </div>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-display font-bold leading-tight text-white">
                      {selectedProduct.name}
                    </h2>
                    <div className="text-3xl font-display font-bold text-gradient">
                      ${selectedProduct.price.toLocaleString()} <span className="text-sm">USD</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-[var(--accent-start)] rounded-full" />
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)]">Description du Trésor</h4>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm md:text-base leading-relaxed font-medium">
                      {selectedProduct.description || "Cet article d'exception a été sélectionné pour sa qualité supérieure et son design unique. Un choix parfait pour ceux qui recherchent l'excellence."}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-[var(--accent-start)] rounded-full" />
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)]">Détails de Livraison</h4>
                    </div>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                        <Package size={14} className="text-[var(--accent-start)]" />
                        <span>Disponible immédiatement en stock RDC</span>
                      </li>
                      <li className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                        <Globe size={14} className="text-[var(--accent-start)]" />
                        <span>Provenance certifiée : {selectedProduct.origin === 'dubai' ? 'Dubaï' : 'Chine'}</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 md:p-8 border-t border-white/5 bg-[var(--bg-secondary)]/50 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4 bg-black/40 rounded-xl p-1.5 border border-white/5">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors text-white"
                      >
                        <Minus size={18} />
                      </button>
                      <span className="text-lg font-bold w-6 text-center text-white">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors text-white"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-[var(--text-secondary)] uppercase tracking-widest font-black">Total</p>
                      <p className="text-2xl font-display font-bold text-gradient">$ {(selectedProduct.price * quantity).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <button 
                      onClick={() => handleAddToCart(selectedProduct)}
                      className="w-full bg-white text-black py-4 md:py-5 rounded-2xl font-black text-xs md:text-sm flex items-center justify-center gap-3 hover:bg-[var(--accent-gradient)] hover:text-white transition-all shadow-2xl uppercase tracking-widest"
                    >
                      <ShoppingCart size={20} />
                      Ajouter au Panier
                    </button>
                    
                    <a 
                      href={generateWhatsAppLink(selectedProduct, '+243997102909', quantity)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#25D366] text-white py-4 md:py-5 rounded-2xl font-black text-xs md:text-sm flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform shadow-2xl uppercase tracking-widest"
                    >
                      <MessageCircle size={20} />
                      Commander via WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
