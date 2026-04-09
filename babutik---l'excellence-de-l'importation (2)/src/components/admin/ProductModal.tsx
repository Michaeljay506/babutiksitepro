import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, Loader2, Package, Plus, ChevronDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../../lib/supabase';
import { toast } from 'sonner';
import { Product } from '../../types';
import BabutikLogo from '../ui/BabutikLogo';

const productSchema = z.object({
  name: z.string().min(2, "Le nom est trop court"),
  price: z.number().positive("Le prix doit être positif"),
  origin: z.enum(['dubai', 'china']),
  category: z.string().min(1, "La catégorie est requise"),
  description: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null;
}

export default function ProductModal({ isOpen, onClose, onSuccess, product }: ProductModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null]);
  const [previewUrls, setPreviewUrls] = useState<(string | null)[]>([null, null, null]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      origin: 'dubai',
      category: 'electronics',
    }
  });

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

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        price: product.price,
        origin: product.origin,
        category: product.category || 'electronics',
        description: product.description || '',
      });
      
      const images = product.images || [product.image_url];
      const newPreviews = [null, null, null] as (string | null)[];
      images.forEach((img, i) => {
        if (i < 3) newPreviews[i] = img;
      });
      setPreviewUrls(newPreviews);
      setImageFiles([null, null, null]);
    } else {
      reset({
        name: '',
        price: 0,
        origin: 'dubai',
        category: 'electronics',
        description: '',
      });
      setPreviewUrls([null, null, null]);
      setImageFiles([null, null, null]);
    }
  }, [product, reset, isOpen]);

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newFiles = [...imageFiles];
      newFiles[index] = file;
      setImageFiles(newFiles);

      const newPreviews = [...previewUrls];
      newPreviews[index] = URL.createObjectURL(file);
      setPreviewUrls(newPreviews);
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    const hasAnyImage = previewUrls.some(url => url !== null) || imageFiles.some(file => file !== null);
    if (!hasAnyImage) {
      toast.error("Veuillez sélectionner au moins une image");
      return;
    }

    setIsUploading(true);
    try {
      // Parallel upload for speed
      const uploadPromises = imageFiles.map(async (file, i) => {
        if (file) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `products/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('products')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('products')
            .getPublicUrl(filePath);
          
          return publicUrl;
        } else if (previewUrls[i] && previewUrls[i]?.startsWith('http')) {
          return previewUrls[i]!;
        }
        return null;
      });

      const results = await Promise.all(uploadPromises);
      const uploadedUrls = results.filter((url): url is string => url !== null);
      const mainImageUrl = uploadedUrls[0] || '';

      // 2. Insert or Update product
      if (product) {
        const { error: dbError } = await supabase
          .from('products')
          .update({
            name: data.name,
            price: data.price,
            origin: data.origin,
            category: data.category,
            description: data.description,
            image_url: mainImageUrl,
            images: uploadedUrls,
          })
          .eq('id', product.id);
        
        if (dbError) throw dbError;
        
        // Premium toast
        toast.success("Produit mis à jour avec élégance", {
          description: "Les modifications sont maintenant visibles sur la boutique.",
          icon: <BabutikLogo size={24} />,
        });
      } else {
        const { error: dbError } = await supabase
          .from('products')
          .insert([{
            name: data.name,
            price: data.price,
            origin: data.origin,
            category: data.category,
            description: data.description,
            image_url: mainImageUrl,
            images: uploadedUrls,
            is_active: true
          }]);

        if (dbError) throw dbError;
        
        // Premium toast
        toast.success("Nouveau produit ajouté au catalogue", {
          description: "Votre article de prestige est désormais en ligne.",
          icon: <BabutikLogo size={24} />,
        });
      }

      reset();
      setImageFiles([null, null, null]);
      setPreviewUrls([null, null, null]);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Full Database Error:', error);
      toast.error(error.message || "Une erreur est survenue lors de l'enregistrement");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-2xl glass-card p-8 overflow-y-auto max-h-[90vh]"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-white"
            >
              <X size={24} />
            </button>

            <h2 className="text-2xl font-display font-bold mb-8">
              {product ? "MODIFIER LE PRODUIT" : "AJOUTER UN PRODUIT"}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Image Uploads */}
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Images du produit (Max 3)</label>
                <div className="grid grid-cols-3 gap-4">
                  {[0, 1, 2].map((index) => (
                    <div 
                      key={index}
                      onClick={() => document.getElementById(`image-upload-${index}`)?.click()}
                      className="relative aspect-square glass rounded-xl border-dashed border-2 border-[var(--border-glass)] flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-start)] transition-colors overflow-hidden"
                    >
                      {previewUrls[index] ? (
                        <img src={previewUrls[index]!} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <Upload className="text-[var(--text-secondary)] mb-1" size={20} />
                          <span className="text-[10px] text-[var(--text-secondary)]">Photo {index + 1}</span>
                        </>
                      )}
                      <input 
                        id={`image-upload-${index}`}
                        type="file" 
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(index, e)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Nom du produit</label>
                  <input 
                    {...register('name')}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
                    placeholder="ex: iPhone 15 Pro"
                  />
                  {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Prix (USD)</label>
                  <input 
                    type="number"
                    {...register('price', { valueAsNumber: true })}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
                    placeholder="0.00"
                  />
                  {errors.price && <p className="text-red-500 text-xs">{errors.price.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Provenance</label>
                  <div className="relative">
                    <select 
                      {...register('origin')}
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)] appearance-none cursor-pointer"
                    >
                      <option value="dubai">Dubaï 🇦🇪</option>
                      <option value="china">Chine 🇨🇳</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none" size={18} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Catégorie</label>
                  <div className="relative">
                    <select 
                      {...register('category')}
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)] appearance-none cursor-pointer"
                    >
                      <option value="electronics">Électronique 📱</option>
                      <option value="cars">Voitures 🚗</option>
                      <option value="fashion">Mode 👕</option>
                      <option value="beauty">Beauté ✨</option>
                      <option value="home">Maison 🏠</option>
                      <option value="other">Autre 📦</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none" size={18} />
                  </div>
                  {errors.category && <p className="text-red-500 text-xs">{errors.category.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">Description courte</label>
                <textarea 
                  {...register('description')}
                  rows={3}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-glass)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-start)]"
                  placeholder="Détails du produit..."
                />
              </div>

              <button 
                type="submit"
                disabled={isUploading}
                className="w-full bg-[var(--accent-gradient)] py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-[var(--accent-glow)] disabled:opacity-50"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : (product ? "MODIFIER LE PRODUIT" : "ENREGISTRER LE PRODUIT")}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
