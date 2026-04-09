import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Mail, ArrowRight, AlertCircle, Key, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import bcrypt from 'bcryptjs';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isRecovering, setIsRecovering] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setIsLoggingIn(true);

    try {
      if (!isSupabaseConfigured()) {
        if (email === 'admin@babutik.com' && password === 'admin123') {
          sessionStorage.setItem('isAdminAuthenticated', 'true');
          toast.success('Connexion réussie (Mode Démo)');
          navigate('/admin');
          return;
        }
        throw new Error("Supabase non configuré");
      }

      // Use maybeSingle() to avoid error if no row found
      const { data: settings, error: fetchError } = await supabase
        .from('admin_settings')
        .select('value')
        .eq('key', 'admin_password')
        .maybeSingle();

      if (fetchError) {
        console.error('Fetch error:', fetchError);
        // Fallback to default credentials if table doesn't exist or other error
        if (email === 'admin@babutik.com' && password === 'admin123') {
          sessionStorage.setItem('isAdminAuthenticated', 'true');
          toast.success('Connexion réussie (Par défaut)');
          navigate('/admin');
          return;
        }
      }

      if (!settings) {
        // No password set in DB yet, use default
        if (email === 'admin@babutik.com' && password === 'admin123') {
          sessionStorage.setItem('isAdminAuthenticated', 'true');
          toast.success('Connexion réussie (Par défaut)');
          navigate('/admin');
        } else {
          setError(true);
          toast.error('Identifiants incorrects');
        }
        return;
      }

      let isMatch = false;
      try {
        // bcryptjs compareSync is safer in browser environments
        isMatch = bcrypt.compareSync(password, settings.value);
      } catch (bcryptErr) {
        console.error('Bcrypt error:', bcryptErr);
        // Fallback for demo/recovery if bcrypt fails
        if (email === 'admin@babutik.com' && password === 'admin123') {
          isMatch = true;
        }
      }
      
      if (email === 'admin@babutik.com' && isMatch) {
        sessionStorage.setItem('isAdminAuthenticated', 'true');
        toast.success('Connexion réussie');
        navigate('/admin');
      } else {
        setError(true);
        toast.error('Identifiants incorrects');
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error("Erreur de connexion");
      setError(true);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRecovering(true);

    try {
      const { data: settings } = await supabase
        .from('admin_settings')
        .select('*');
      
      const storedCode = settings?.find(s => s.key === 'recovery_code')?.value;

      if (recoveryCode.trim() === storedCode) {
        const salt = bcrypt.genSaltSync(10);
        const newHash = bcrypt.hashSync(newPassword, salt);

        await supabase
          .from('admin_settings')
          .upsert({ key: 'admin_password', value: newHash }, { onConflict: 'key' });

        toast.success("Mot de passe réinitialisé ! Connectez-vous.");
        setShowRecovery(false);
        setPassword('');
      } else {
        toast.error("Code de récupération invalide");
      }
    } catch (err) {
      console.error('Recovery error:', err);
      toast.error("Erreur lors de la récupération");
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-10 w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[var(--accent-gradient)] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[var(--accent-glow)]">
            <Lock className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">ADMINISTRATION</h1>
          <p className="text-[var(--text-secondary)] text-sm">Connectez-vous pour gérer Babutik</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-sm"
          >
            <AlertCircle size={18} />
            Email ou mot de passe incorrect
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-[var(--accent-start)] transition-colors"
                placeholder="admin@babutik.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Mot de passe</label>
              <button 
                type="button"
                onClick={() => setShowRecovery(true)}
                className="text-[10px] uppercase font-bold text-[var(--accent-start)] hover:underline"
              >
                Oublié ?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-[var(--accent-start)] transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoggingIn}
            className="w-full bg-[var(--accent-gradient)] py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-[var(--accent-glow)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                SE CONNECTER
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Recovery Modal */}
      <AnimatePresence>
        {showRecovery && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecovery(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative glass-card p-8 max-w-md w-full space-y-8"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-500">
                    <Key size={20} />
                  </div>
                  <h3 className="text-xl font-display font-bold">RÉCUPÉRATION</h3>
                </div>
                <button onClick={() => setShowRecovery(false)} className="text-[var(--text-secondary)] hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleRecovery} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Code de Récupération</label>
                  <input 
                    type="text" 
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl py-4 px-4 focus:outline-none focus:border-orange-500 font-mono text-center tracking-widest"
                    placeholder="BABUTIK-XXXX-XXXX"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Nouveau Mot de Passe</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl py-4 px-4 focus:outline-none focus:border-[var(--accent-start)]"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isRecovering}
                  className="w-full bg-orange-500 py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  {isRecovering ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save size={20} />
                      RÉINITIALISER
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
