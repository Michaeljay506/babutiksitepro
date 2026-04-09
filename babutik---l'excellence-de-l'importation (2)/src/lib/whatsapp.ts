import { Product } from '../types';
import { CartItem } from '../stores/useStore';

export function generateWhatsAppLink(
  product: Product,
  phoneNumber: string,
  quantity: number = 1
): string {
  const message = encodeURIComponent(
    `Bonjour Babutik ! 👋\n\nJe souhaite commander :\n` +
    `📦 *${product.name}*\n` +
    `🔢 Quantité : ${quantity}\n` +
    `🌍 Provenance : ${product.origin === 'dubai' ? 'Dubaï 🇦🇪' : 'Chine 🇨🇳'}\n` +
    `💰 Prix : $${product.price} USD\n` +
    `💵 Total : $${product.price * quantity} USD\n\n` +
    `Merci de me recontacter pour confirmer ma commande.`
  );
  return `https://wa.me/${phoneNumber.replace('+', '')}?text=${message}`;
}

export function generateCartWhatsAppLink(
  cart: CartItem[],
  phoneNumber: string
): string {
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  let message = `Bonjour Babutik ! 👋\n\nJe souhaite passer une commande groupée :\n\n`;
  
  cart.forEach((item, index) => {
    message += `${index + 1}. *${item.name}*\n`;
    message += `   Quantité : ${item.quantity}\n`;
    message += `   Prix : $${item.price} USD\n`;
    message += `   Total : $${item.price * item.quantity} USD\n\n`;
  });
  
  message += `━━━━━━━━━━━━━━━\n`;
  message += `💰 *TOTAL GÉNÉRAL : $${total} USD*\n\n`;
  message += `Merci de me recontacter pour finaliser ma commande.`;
  
  return `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodeURIComponent(message)}`;
}
