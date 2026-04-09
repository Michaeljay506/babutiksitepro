import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Edit, Package, Globe, DollarSign, LogOut, Search, AlertCircle, Megaphone, Settings, LayoutDashboard, History, TrendingUp, ArrowUpRight, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductModal from '../../components/admin/ProductModal';
import PromotionEditor from '../../components/admin/PromotionEditor';
import AdminSettings from '../../components/admin/AdminSettings';
import LogoLoading from '../../components/ui/LogoLoading';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Product } from '../../types';
import { Toaster, toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'promotions' | 'settings'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const fetchProducts = async () => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error("Erreur lors du chargement des produits");
      } else {
        setProducts(data || []);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const isAuthenticated = sessionStorage.getItem('isAdminAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/admin/login');
      return;
    }

    fetchProducts();

    // Real-time subscription
    let channel: any = null;
    if (isSupabaseConfigured()) {
      channel = supabase
        .channel('admin-products-realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          () => {
            fetchProducts();
          }
        )
        .subscribe();
    }

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setProductToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productToDelete);

    if (error) {
      toast.error("Erreur lors de la suppression");
    } else {
      toast.success("Produit supprimé");
      fetchProducts();
    }
    setIsConfirmOpen(false);
    setProductToDelete(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    navigate('/admin/login');
  };

  const formatSafeDate = (dateStr: string | undefined, formatStr: string) => {
    if (!dateStr) return 'Récemment';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Date invalide';
      return format(date, formatStr, { locale: fr });
    } catch (err) {
      console.error('Date formatting error:', err);
      return 'Erreur date';
    }
  };

  // Safety checks for data calculations
  const safeProducts = Array.isArray(products) ? products : [];
  
  const filteredProducts = safeProducts.filter(p => 
    (p?.name || '').toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  const totalValue = safeProducts.reduce((acc, p) => acc + (Number(p?.price) || 0), 0);
  const dubaiCount = safeProducts.filter(p => p?.origin === 'dubai').length;
  const chinaCount = safeProducts.filter(p => p?.origin === 'china').length;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-bold uppercase tracking-tighter">ADMINISTRATION</h1>
            <p className="text-[var(--text-secondary)]">Gérez vos produits et vos offres publicitaires</p>
          </div>
          
          <button 
            onClick={handleLogout}
            className="glass px-6 py-3 rounded-xl text-[var(--text-primary)] font-bold flex items-center gap-2 hover:bg-red-500/20 transition-colors w-fit"
          >
            <LogOut size={20} />
            DÉCONNEXION
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-12 bg-[var(--bg-secondary)] p-1.5 rounded-2xl border border-[var(--border-glass)] w-fit">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'dashboard' ? 'bg-[var(--accent-gradient)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <LayoutDashboard size={16} />
            DASHBOARD
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'products' ? 'bg-[var(--accent-gradient)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <Package size={16} />
            PRODUITS
          </button>
          <button 
            onClick={() => setActiveTab('promotions')}
            className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'promotions' ? 'bg-[var(--accent-gradient)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <Megaphone size={16} />
            PUBLICITÉS
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'settings' ? 'bg-[var(--accent-gradient)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <Settings size={16} />
            SÉCURITÉ
          </button>
        </div>

        {!isSupabaseConfigured() ? (
          <div className="glass-card p-12 flex flex-col items-center justify-center gap-6 text-center">
            <div className="w-20 h-20 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
              <AlertCircle size={40} />
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">Configuration Supabase Manquante</h2>
              <p className="text-[var(--text-secondary)] max-w-lg mx-auto">
                Pour utiliser le dashboard admin, vous devez configurer vos clés Supabase dans les secrets du projet (Settings {"→"} Secrets).
              </p>
              <div className="pt-4 flex flex-col items-center gap-2 text-sm text-[var(--text-secondary)]">
                <p>Variables requises :</p>
                <code className="bg-black/30 px-3 py-1 rounded border border-white/10">VITE_SUPABASE_URL</code>
                <code className="bg-black/30 px-3 py-1 rounded border border-white/10">VITE_SUPABASE_ANON_KEY</code>
              </div>
            </div>
          </div>
        ) : activeTab === 'dashboard' ? (
          <div className="space-y-12">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Package size={80} />
                </div>
                <div className="space-y-4">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-500">
                    <Package size={20} />
                  </div>
                  <div>
                    <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest">Total Inventaire</p>
                    <div className="flex items-end gap-2">
                      <p className="text-3xl font-display font-bold">{safeProducts.length}</p>
                      <span className="text-green-500 text-xs font-bold mb-1 flex items-center">
                        <ArrowUpRight size={14} /> +2
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <DollarSign size={80} />
                </div>
                <div className="space-y-4">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center text-green-500">
                    <DollarSign size={20} />
                  </div>
                  <div>
                    <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest">Valeur Marchande</p>
                    <div className="flex items-end gap-2">
                      <p className="text-3xl font-display font-bold">${totalValue.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Globe size={80} />
                </div>
                <div className="space-y-4">
                  <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-500">
                    <Globe size={20} />
                  </div>
                  <div>
                    <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest">Provenance Dubaï</p>
                    <div className="flex items-end gap-2">
                      <p className="text-3xl font-display font-bold">{dubaiCount}</p>
                      <p className="text-[var(--text-secondary)] text-xs mb-1">({Math.round((dubaiCount / (safeProducts.length || 1)) * 100)}%)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <TrendingUp size={80} />
                </div>
                <div className="space-y-4">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-500">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest">Provenance Chine</p>
                    <div className="flex items-end gap-2">
                      <p className="text-3xl font-display font-bold">{chinaCount}</p>
                      <p className="text-[var(--text-secondary)] text-xs mb-1">({Math.round((chinaCount / (safeProducts.length || 1)) * 100)}%)</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Activity */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-[var(--accent-start)]">
                      <History size={18} />
                    </div>
                    <h2 className="font-display font-bold text-xl uppercase tracking-tight">Historique Récent</h2>
                  </div>
                  <button 
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-bold text-[var(--accent-start)] hover:underline uppercase tracking-widest"
                  >
                    Voir tout
                  </button>
                </div>

                <div className="glass-card divide-y divide-[var(--border-glass)]">
                  {safeProducts.slice(0, 5).map((product, idx) => (
                    <div key={product.id} className="p-6 flex items-center justify-between group hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img src={product.image_url} alt="" className="w-12 h-12 rounded-xl object-cover border border-[var(--border-glass)]" />
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-[var(--bg-primary)] flex items-center justify-center text-[10px] text-white">
                            <Plus size={10} />
                          </div>
                        </div>
                        <div>
                          <p className="font-bold text-sm group-hover:text-[var(--accent-start)] transition-colors">{product.name}</p>
                          <p className="text-[var(--text-secondary)] text-[10px] uppercase tracking-widest">Nouveau produit ajouté</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold">${product.price.toLocaleString()}</p>
                        <div className="flex items-center justify-end gap-1 text-[var(--text-secondary)] text-[10px]">
                          <Clock size={10} />
                          <span>{formatSafeDate(product.created_at, 'HH:mm')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {safeProducts.length === 0 && (
                    <div className="p-12 text-center text-[var(--text-secondary)]">
                      <p className="text-sm italic">Aucune activité récente à afficher.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions & Tips */}
              <div className="space-y-8">
                <div className="space-y-6">
                  <h2 className="font-display font-bold text-xl uppercase tracking-tight">Actions Rapides</h2>
                  <div className="grid grid-cols-1 gap-4">
                    <button 
                      onClick={handleAdd}
                      className="glass p-4 rounded-2xl flex items-center gap-4 hover:bg-[var(--accent-gradient)] hover:text-white transition-all group"
                    >
                      <div className="w-10 h-10 bg-[var(--accent-gradient)] rounded-xl flex items-center justify-center text-white group-hover:bg-white group-hover:text-[var(--accent-start)] transition-colors">
                        <Plus size={20} />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-sm">Nouveau Produit</p>
                        <p className="text-[var(--text-secondary)] text-[10px] group-hover:text-white/80 transition-colors">Ajouter à l'inventaire</p>
                      </div>
                    </button>
                    <button 
                      onClick={() => setActiveTab('promotions')}
                      className="glass p-4 rounded-2xl flex items-center gap-4 hover:bg-[var(--accent-gradient)] hover:text-white transition-all group"
                    >
                      <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-500 group-hover:bg-white group-hover:text-purple-500 transition-colors">
                        <Megaphone size={20} />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-sm">Gérer Publicités</p>
                        <p className="text-[var(--text-secondary)] text-[10px] group-hover:text-white/80 transition-colors">Mettre à jour les offres</p>
                      </div>
                    </button>
                    <button 
                      onClick={() => setActiveTab('settings')}
                      className="glass p-4 rounded-2xl flex items-center gap-4 hover:bg-[var(--accent-gradient)] hover:text-white transition-all group"
                    >
                      <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-500 group-hover:bg-white group-hover:text-orange-500 transition-colors">
                        <Settings size={20} />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-sm">Sécurité</p>
                        <p className="text-[var(--text-secondary)] text-[10px] group-hover:text-white/80 transition-colors">Gérer les accès</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="glass-card p-6 bg-[var(--accent-gradient)] text-white border-none">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <TrendingUp size={18} />
                    </div>
                    <h3 className="font-display font-bold text-sm uppercase tracking-tight">Conseil Premium</h3>
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">
                    Les produits avec des photos de haute qualité et des descriptions détaillées ont un taux de conversion 40% plus élevé sur Babutik.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'promotions' ? (
          <PromotionEditor />
        ) : activeTab === 'settings' ? (
          <AdminSettings />
        ) : (
          <>
            {/* Stats & Actions */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
              <div className="flex gap-4 w-full md:w-auto">
                <button 
                  onClick={handleAdd}
                  disabled={!isSupabaseConfigured()}
                  className={`flex-1 md:flex-none px-8 py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-[var(--accent-glow)] ${
                    !isSupabaseConfigured() ? 'bg-gray-600 cursor-not-allowed opacity-50' : 'bg-[var(--accent-gradient)]'
                  }`}
                >
                  <Plus size={20} />
                  AJOUTER PRODUIT
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="glass-card p-8 flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-500">
                  <Package size={28} />
                </div>
                <div>
                  <p className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest">Total Produits</p>
                  <p className="text-3xl font-display font-bold">{safeProducts.length}</p>
                </div>
              </div>
              <div className="glass-card p-8 flex items-center gap-6">
                <div className="w-14 h-14 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-500">
                  <Globe size={28} />
                </div>
                <div>
                  <p className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest">Dubaï / Chine</p>
                  <p className="text-3xl font-display font-bold">{dubaiCount} / {chinaCount}</p>
                </div>
              </div>
              <div className="glass-card p-8 flex items-center gap-6">
                <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center text-green-500">
                  <DollarSign size={28} />
                </div>
                <div>
                  <p className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest">Valeur Stock</p>
                  <p className="text-3xl font-display font-bold">${totalValue.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Search & Table */}
            <div className="glass-card overflow-hidden">
              <div className="p-8 border-b border-[var(--border-glass)] flex flex-col md:flex-row md:items-center justify-between gap-6">
                <h2 className="font-display font-bold text-xl">LISTE DES PRODUITS</h2>
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
                  <input 
                    type="text" 
                    placeholder="Rechercher un produit..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-[var(--accent-start)]"
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                {isLoading ? (
                  <LogoLoading message="Chargement de l'inventaire..." />
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-[10px] uppercase tracking-widest">
                        <th className="px-8 py-4">Produit & Détails</th>
                        <th className="px-8 py-4 text-center">Catégorie</th>
                        <th className="px-8 py-4 text-center">Provenance</th>
                        <th className="px-8 py-4 text-center">Statut</th>
                        <th className="px-8 py-4 text-center">Prix</th>
                        <th className="px-8 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-glass)]">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-white/5 transition-all group">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="relative shrink-0">
                                <img src={product.image_url} alt="" className="w-14 h-14 rounded-xl object-cover border border-[var(--border-glass)] group-hover:scale-105 transition-transform" />
                                {product.images && product.images.length > 1 && (
                                  <div className="absolute -top-2 -right-2 bg-[var(--accent-start)] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full border border-[var(--bg-primary)]">
                                    +{product.images.length - 1}
                                  </div>
                                )}
                              </div>
                              <div className="space-y-1">
                                <span className="font-bold text-[var(--text-primary)] block group-hover:text-[var(--accent-start)] transition-colors">{product.name}</span>
                                <p className="text-[var(--text-secondary)] text-[10px] line-clamp-1 max-w-[200px] italic">
                                  {product.description || "Aucune description fournie"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold uppercase text-[var(--text-secondary)] border border-white/5">
                              {product.category === 'electronics' ? 'Électronique' : 
                               product.category === 'cars' ? 'Voitures' : 
                               product.category === 'fashion' ? 'Mode' : 
                               product.category === 'beauty' ? 'Beauté' : 
                               product.category === 'home' ? 'Maison' : 
                               product.category === 'other' ? 'Autre' : 'Divers'}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <span className="px-3 py-1 glass rounded-full text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 w-fit mx-auto">
                              {product.origin === 'dubai' ? (
                                <><span>🇦🇪</span> DUBAÏ</>
                              ) : (
                                <><span>🇨🇳</span> CHINE</>
                              )}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                              <span className="text-[10px] font-bold uppercase tracking-widest text-green-500">Actif</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <div className="space-y-0.5">
                              <span className="font-display font-bold text-lg text-[var(--accent-start)]">
                                ${product.price.toLocaleString()}
                              </span>
                              <p className="text-[var(--text-secondary)] text-[8px] uppercase tracking-tighter">Prix de vente</p>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => handleEdit(product)}
                                className="p-2.5 glass rounded-xl hover:text-blue-500 hover:bg-blue-500/10 transition-all"
                                title="Modifier"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDelete(product.id)}
                                className="p-2.5 glass rounded-xl hover:text-red-500 hover:bg-red-500/10 transition-all"
                                title="Supprimer"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }} 
        onSuccess={fetchProducts}
        product={editingProduct}
      />

      {/* Confirmation Modal */}
      <AnimatePresence>
        {isConfirmOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConfirmOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative glass-card p-8 max-w-sm w-full text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-red-500 mx-auto">
                <Trash2 size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-display font-bold">SUPPRIMER ?</h3>
                <p className="text-[var(--text-secondary)] text-sm">Cette action est irréversible. Voulez-vous vraiment supprimer ce produit ?</p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsConfirmOpen(false)}
                  className="flex-1 px-6 py-3 glass rounded-xl font-bold hover:bg-white/5 transition-colors"
                >
                  ANNULER
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors"
                >
                  SUPPRIMER
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
