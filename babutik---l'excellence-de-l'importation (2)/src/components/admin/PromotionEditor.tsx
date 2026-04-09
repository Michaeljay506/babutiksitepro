import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Save, Loader2, Megaphone, Upload, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../../lib/supabase';
import { toast } from 'sonner';
import { Promotion } from '../../types';
import BabutikLogo from '../ui/BabutikLogo';
import LogoLoading from '../ui/LogoLoading';

const promoSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  code: z.string().optional(),
  button_text: z.string().optional(),
  whatsapp_number: z.string().optional(),
});

type PromoFormValues = z.infer<typeof promoSchema>;

export default function PromotionEditor() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [promo, setPromo] = useState<Promotion | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<PromoFormValues>({
    resolver: zodResolver(promoSchema),
  });

  const fetchPromo = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('promotions')
        .select('*')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        toast.error("Erreur lors du chargement de la promotion");
      } else if (data) {
        setPromo(data);
        reset({
          title: data.title || '',
          subtitle: data.subtitle || '',
          description: data.description || '',
          code: data.code || '',
          button_text: data.button_text || '',
          whatsapp_number: data.whatsapp_number || '',
        });
        setPreviewUrl(data.image_url || null);
      }
    } catch (err) {
      console.error('Error fetching promo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPromo();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: PromoFormValues) => {
    setIsSaving(true);
    try {
      let imageUrl = previewUrl;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `promotions/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('products') // Use existing bucket or create 'promotions'
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(filePath);
        
        imageUrl = publicUrl;
      }

      const promoData = {
        ...data,
        image_url: imageUrl,
        is_active: true,
        updated_at: new Date().toISOString(),
      };

      if (promo) {
        const { error } = await supabase
          .from('promotions')
          .update(promoData)
          .eq('id', promo.id);

        if (error) throw error;
        toast.success("Publicité mise à jour avec élégance", {
          description: "Votre nouvelle offre est maintenant visible sur la page d'accueil.",
          icon: <BabutikLogo size={24} />,
        });
      } else {
        const { error } = await supabase
          .from('promotions')
          .insert([promoData]);

        if (error) throw error;
        toast.success("Publicité publiée avec succès", {
          description: "Votre nouvelle offre est maintenant visible sur la page d'accueil.",
          icon: <BabutikLogo size={24} />,
        });
        fetchPromo();
      }
    } catch (error: any) {
      console.error('Full Promotion Error:', error);
      toast.error(error.message || "Une erreur est survenue lors de la publication");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LogoLoading message="Chargement de la publicité..." />;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-8"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-500">
          <Megaphone size={24} />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold">GESTION DES PROMOTIONS</h2>
          <p className="text-xs text-[var(--text-secondary)]">Modifiez l'offre spéciale affichée sur la page d'accueil</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Affiche / Image Upload */}
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Affiche Publicitaire (Optionnel)</label>
          <div 
            onClick={() => document.getElementById('promo-image')?.click()}
            className="relative aspect-[21/9] w-full glass rounded-2xl border-dashed border-2 border-[var(--border-glass)] flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-start)] transition-all overflow-hidden group"
          >
            {previewUrl ? (
              <>
                <img src={previewUrl} alt="Promo Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Upload className="text-white" size={32} />
                </div>
              </>
            ) : (
              <>
                <Upload className="text-[var(--text-secondary)] mb-2" size={32} />
                <span className="text-sm text-[var(--text-secondary)]">Uploader une affiche (Image)</span>
                <p className="text-[10px] text-[var(--text-secondary)] mt-1">Recommandé: 1200x500px</p>
              </>
            )}
            <input 
              id="promo-image"
              type="file" 
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>
          {previewUrl && (
            <button 
              type="button"
              onClick={() => { setPreviewUrl(null); setImageFile(null); }}
              className="text-xs text-red-500 flex items-center gap-1 hover:underline"
            >
              <X size={14} /> Supprimer l'image
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-[var(--accent-start)] uppercase tracking-widest">Textes de la publicité</h3>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Titre Principal</label>
              <input 
                {...register('title')}
                placeholder="ex: PROMOTION EXCLUSIVE"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Sous-titre / Badge</label>
              <input 
                {...register('subtitle')}
                placeholder="ex: Offre Spéciale"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Description</label>
              <textarea 
                {...register('description')}
                rows={4}
                placeholder="Détails de l'offre..."
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-bold text-[var(--accent-start)] uppercase tracking-widest">Configuration du bouton</h3>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Code Promo</label>
              <input 
                {...register('code')}
                placeholder="ex: BABU2025"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Texte du bouton</label>
              <input 
                {...register('button_text')}
                placeholder="ex: EN PROFITER"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">WhatsApp de contact</label>
              <input 
                {...register('whatsapp_number')}
                placeholder="ex: +243997102909"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
              />
            </div>
          </div>
        </div>

        <button 
          type="submit"
          disabled={isSaving}
          className="w-full bg-[var(--accent-gradient)] py-5 rounded-2xl text-white font-bold flex items-center justify-center gap-3 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[var(--accent-glow)] disabled:opacity-50 uppercase tracking-widest text-sm"
        >
          {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
          PUBLIER LA PUBLICITÉ
        </button>
      </form>
    </motion.div>
  );
}
