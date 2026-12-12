// n = [FR, AR] ; tags = [[FR, AR]] ; image = /public/images/...
export const PRODUCTS = [
  { id: 'huile-cheveux', cat: ['cheveux'], price: 199, image: '/images/pro/huile-cheveux.jpg', n: ['Huile pour les cheveux', 'زيت الشعر'], tags: [['100% naturelle', '100% طبيعي'], ['Fortifie les racines', 'تقوّي الجذور'], ['Réduit la chute', 'تحدّ من التساقط']] },
  { id: 'huile-argan', cat: ['visage', 'cheveux', 'corps'], price: 119, size: '30 ml', image: '/images/pro/argan.jpg', n: ["Huile d'argan", 'زيت أركان'], tags: [['100% naturelle', '100% طبيعي'], ['Visage', 'الوجه'], ['Cheveux', 'الشعر'], ['Corps', 'الجسم']] },
  { id: 'gommage-visage', cat: ['visage'], price: 99, size: '100 ml', image: '/images/pro/gommage-visage.jpg', n: ['Gommage pour le visage', 'كوماج الوجه'], tags: [['Nettoie en profondeur', 'ينقّي بعمق'], ['Unifie le teint', 'يوحّد اللون']] },
  { id: 'gommage-nila', cat: ['corps', 'bain'], price: 99, size: '100 ml', image: '/images/pro/gommage-nila.jpg', n: ['Gommage Nila', 'كوماج نيلة'], tags: [] },
  { id: 'creme-pieds', cat: ['pieds'], price: 149, size: '100 ml', image: '/images/pro/creme-pieds.jpg', n: ['Crème hydratante pieds', 'كريم ترطيب القدمين'], tags: [['Aker Fassi', 'عكر فاسي'], ['Rose', 'ورد'], ['Hydratante', 'مرطّبة']] },
  { id: 'gommage-pieds', cat: ['pieds'], price: 149, image: '/images/pro/gommage-pieds.jpg', n: ['Gommage pieds', 'كوماج القدمين'], tags: [['Aker Fassi', 'عكر فاسي'], ['Rose', 'ورد']] },
  { id: 'sel-rose', cat: ['bain'], price: 99, size: '350 g', image: '/images/pro/sel-rose.jpg', n: ['Sel de bain à la rose', 'ملحة الحمام بالورد'], tags: [['Relaxant', 'مريحة'], ['Adoucissant', 'مطرّية'], ['Parfum floral', 'عطر زهري']] },
  { id: 'sel-lavande', cat: ['bain'], price: 99, size: '350 g', image: '/images/pro/sel-lavande.jpg', n: ['Sel de bain à la lavande', 'ملحة الحمام بالخزامى'], tags: [['Apaisant', 'مهدّئة'], ['Déstressant', 'ضد التوتر'], ['Détente', 'استرخاء']] },
  { id: 'sel-royal', cat: ['bain'], price: 99, size: '350 g', image: '/images/pro/sel-royal.jpg', n: ['Sel de bain Rituel Royal', 'ملحة الحمام رويال'], tags: [['Rose · Lavande · Romarin', 'ورد · خزامى · إكليل الجبل'], ['Purifiant', 'منقّية'], ['Revitalisant', 'منشّطة']] },
]
export const PACKS = [
  { id: 'pack-complet', price: 549, best: true, image: '/images/pack-complet.jpg', n: ['Pack Complet', 'الباك الكامل'], items: ['sel-rose', 'huile-cheveux', 'gommage-nila', 'gommage-visage', 'huile-argan', 'gommage-pieds', 'creme-pieds'] },
  { id: 'pack-duo', price: 249, image: '/images/pack-duo.jpg', n: ['Pack Cheveux + Visage', 'باك الشعر + الوجه'], items: ['huile-cheveux', 'gommage-visage'] },
]