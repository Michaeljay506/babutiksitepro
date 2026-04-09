import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, ShieldCheck, AlertCircle, Save, Eye, EyeOff, Key } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { toast } from 'sonner';
import bcrypt from 'bcryptjs';

export default function AdminSettings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [recoveryCode, setRecoveryCode] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    // Simple password strength calculation
    let strength = 0;
    if (newPassword.length >= 8) strength += 25;
    if (/[A-Z]/.test(newPassword)) strength += 25;
    if (/[0-9]/.test(newPassword)) strength += 25;
    if (/[^A-Za-z0-9]/.test(newPassword)) strength += 25;
    setPasswordStrength(strength);
  }, [newPassword]);

  const fetchSettings = async () => {
    const { data } = await supabase
      .from('admin_settings')
      .select('*');
    
    const code = data?.find(s => s.key === 'recovery_code')?.value;
    if (code) {
      setRecoveryCode(code);
    } else {
      // Generate initial recovery code if none exists
      const newCode = `BABUTIK-${Math.random().toString(36).toUpperCase().substring(2, 6)}-${Math.random().toString(36).toUpperCase().substring(2, 6)}`;
      setRecoveryCode(newCode);
      await supabase.from('admin_settings').upsert({ key: 'recovery_code', value: newCode }, { onConflict: 'key' });
    }
  };

  const generateNewRecoveryCode = async () => {
    const newCode = `BABUTIK-${Math.random().toString(36).toUpperCase().substring(2, 6)}-${Math.random().toString(36).toUpperCase().substring(2, 6)}`;
    setRecoveryCode(newCode);
    await supabase.from('admin_settings').upsert({ key: 'recovery_code', value: newCode }, { onConflict: 'key' });
    toast.success("Nouveau code de récupération généré !");
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("Les nouveaux mots de passe ne correspondent pas");
      return;
    }

    if (passwordStrength < 75) {
      toast.error("Le mot de passe n'est pas assez sécurisé");
      return;
    }

    setIsUpdating(true);

    try {
      // 1. Get current stored password
      const { data: settings, error: fetchError } = await supabase
        .from('admin_settings')
        .select('value')
        .eq('key', 'admin_password')
        .single();

      // If no setting exists yet, we assume the default 'admin123'
      const storedHash = settings?.value;
      
      if (storedHash) {
        try {
          const isMatch = bcrypt.compareSync(currentPassword, storedHash);
          if (!isMatch) {
            toast.error("Le mot de passe actuel est incorrect");
            setIsUpdating(false);
            return;
          }
        } catch (bcryptErr) {
          console.error('Bcrypt error:', bcryptErr);
          // Fallback if bcrypt fails in browser
          if (currentPassword !== 'admin123') {
            toast.error("Erreur de vérification du mot de passe");
            setIsUpdating(false);
            return;
          }
        }
      } else if (currentPassword !== 'admin123') {
        toast.error("Le mot de passe actuel est incorrect (par défaut: admin123)");
        setIsUpdating(false);
        return;
      }

      // 2. Hash new password
      let newHash = '';
      try {
        const salt = bcrypt.genSaltSync(10);
        newHash = bcrypt.hashSync(newPassword, salt);
      } catch (hashErr) {
        console.error('Hash error:', hashErr);
        toast.error("Erreur lors du cryptage du mot de passe");
        setIsUpdating(false);
        return;
      }

      // 3. Update or Insert
      const { error: updateError } = await supabase
        .from('admin_settings')
        .upsert({ key: 'admin_password', value: newHash }, { onConflict: 'key' });

      if (updateError) throw updateError;

      toast.success("Mot de passe mis à jour avec succès !");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
    } catch (err) {
      console.error('Error updating password:', err);
      toast.error("Erreur lors de la mise à jour. Vérifiez que la table 'admin_settings' existe dans Supabase.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[var(--accent-gradient)] rounded-2xl flex items-center justify-center text-white shadow-[var(--accent-glow)]">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold uppercase tracking-tight">SÉCURITÉ & ACCÈS</h2>
            <p className="text-[var(--text-secondary)] text-xs uppercase tracking-widest">Gérez vos identifiants de prestige</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-8 md:p-10">
            <form onSubmit={handleUpdatePassword} className="space-y-8">
              {/* Current Password */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                  <Key size={12} className="text-[var(--accent-start)]" /> Mot de passe actuel
                </label>
                <div className="relative">
                  <input 
                    type={showPasswords ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-2xl py-4 px-6 focus:outline-none focus:border-[var(--accent-start)] transition-all focus:ring-4 focus:ring-[var(--accent-start)]/10"
                    placeholder="Entrez votre mot de passe actuel"
                    required
                  />
                </div>
              </div>

              <div className="h-[1px] bg-gradient-to-r from-transparent via-[var(--border-glass)] to-transparent w-full" />

              {/* New Password */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                      <Lock size={12} className="text-[var(--accent-start)]" /> Nouveau mot de passe
                    </label>
                    <button 
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="text-[var(--text-secondary)] hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"
                    >
                      {showPasswords ? <><EyeOff size={14} /> Masquer</> : <><Eye size={14} /> Afficher</>}
                    </button>
                  </div>
                  <input 
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-2xl py-4 px-6 focus:outline-none focus:border-[var(--accent-start)] transition-all focus:ring-4 focus:ring-[var(--accent-start)]/10"
                    placeholder="Minimum 8 caractères, Majuscules, Chiffres"
                    required
                  />
                  
                  {/* Strength Meter */}
                  <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                    <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest">
                      <span className="text-[var(--text-secondary)]">Force du mot de passe</span>
                      <span className={
                        passwordStrength <= 25 ? 'text-red-500' :
                        passwordStrength <= 50 ? 'text-orange-500' :
                        passwordStrength <= 75 ? 'text-yellow-500' : 'text-green-500'
                      }>
                        {passwordStrength <= 25 ? 'Faible' :
                         passwordStrength <= 50 ? 'Moyen' :
                         passwordStrength <= 75 ? 'Bon' : 'Excellent'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${passwordStrength}%` }}
                        className={`h-full transition-colors duration-500 ${
                          passwordStrength <= 25 ? 'bg-red-500' :
                          passwordStrength <= 50 ? 'bg-orange-500' :
                          passwordStrength <= 75 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] flex items-center gap-2">
                    <Lock size={12} className="text-[var(--accent-start)]" /> Confirmer le mot de passe
                  </label>
                  <input 
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-2xl py-4 px-6 focus:outline-none focus:border-[var(--accent-start)] transition-all focus:ring-4 focus:ring-[var(--accent-start)]/10"
                    placeholder="Répétez le nouveau mot de passe"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isUpdating}
                className="w-full bg-[var(--accent-gradient)] py-5 rounded-2xl text-white font-bold flex items-center justify-center gap-3 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[var(--accent-glow)] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
              >
                {isUpdating ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Save size={20} />
                    Mettre à jour l'accès
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          {/* Recovery Code Section */}
          <div className="glass-card p-8 space-y-6 border-orange-500/20">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500">
                <Key size={20} />
              </div>
              <h3 className="font-display font-bold text-lg uppercase tracking-tight">Récupération</h3>
            </div>

            <div className="space-y-4">
              <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                Ce code unique permet de réinitialiser votre accès en cas d'oubli. Gardez-le en lieu sûr.
              </p>
              <div className="p-6 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex flex-col items-center gap-4 group relative overflow-hidden">
                <div className="absolute inset-0 bg-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <span className="text-xl font-mono font-bold tracking-[0.2em] text-orange-500 select-all relative z-10">
                  {recoveryCode || 'Chargement...'}
                </span>
                <button 
                  onClick={generateNewRecoveryCode}
                  className="text-[10px] font-bold text-orange-500/60 hover:text-orange-500 transition-colors uppercase tracking-widest underline underline-offset-4 relative z-10"
                >
                  Régénérer
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 bg-blue-500/10 border-blue-500/20">
            <div className="flex gap-4">
              <AlertCircle className="shrink-0 text-blue-500" size={20} />
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-blue-200">Conseil Sécurité</h4>
                <p className="text-[10px] leading-relaxed text-blue-200/70">
                  Changez votre mot de passe tous les 90 jours pour maintenir un niveau de sécurité optimal sur votre plateforme de prestige.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
