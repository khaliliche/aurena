export const CONFIG = {
  whatsapp: '212600000000', // TODO: numéro WhatsApp Aurena, format international sans +
  instagram: 'https://www.instagram.com/aurena_officielle/',
  shippingFee: 0, // 0 = livraison gratuite
}
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')