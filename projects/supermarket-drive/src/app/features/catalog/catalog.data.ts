export interface Product {
  id: number;
  name: string;
  category: Category;
  priceCents: number;
  unit: string;
  emoji: string;
}

export const categories = ['Fruits & légumes', 'Crèmerie', 'Boulangerie', 'Épicerie', 'Boissons', 'Hygiène'] as const;
export type Category = (typeof categories)[number];

// shortcut: static catalogue, replace with an API call when a backend exists
export const products: Product[] = [
  { id: 1, name: 'Bananes', category: 'Fruits & légumes', priceCents: 199, unit: '1 kg', emoji: '🍌' },
  { id: 2, name: 'Pommes Gala', category: 'Fruits & légumes', priceCents: 289, unit: '1,5 kg', emoji: '🍎' },
  { id: 3, name: 'Tomates grappe', category: 'Fruits & légumes', priceCents: 349, unit: '1 kg', emoji: '🍅' },
  { id: 4, name: 'Carottes', category: 'Fruits & légumes', priceCents: 129, unit: '1 kg', emoji: '🥕' },
  { id: 5, name: 'Avocats', category: 'Fruits & légumes', priceCents: 259, unit: 'x2', emoji: '🥑' },
  { id: 6, name: 'Lait demi-écrémé', category: 'Crèmerie', priceCents: 109, unit: '1 L', emoji: '🥛' },
  { id: 7, name: 'Œufs plein air', category: 'Crèmerie', priceCents: 329, unit: 'x12', emoji: '🥚' },
  { id: 8, name: 'Comté 12 mois', category: 'Crèmerie', priceCents: 549, unit: '250 g', emoji: '🧀' },
  { id: 9, name: 'Beurre doux', category: 'Crèmerie', priceCents: 279, unit: '250 g', emoji: '🧈' },
  { id: 10, name: 'Baguette tradition', category: 'Boulangerie', priceCents: 115, unit: '250 g', emoji: '🥖' },
  { id: 11, name: 'Croissants', category: 'Boulangerie', priceCents: 399, unit: 'x6', emoji: '🥐' },
  { id: 12, name: 'Pâtes penne', category: 'Épicerie', priceCents: 135, unit: '500 g', emoji: '🍝' },
  { id: 13, name: 'Riz basmati', category: 'Épicerie', priceCents: 249, unit: '1 kg', emoji: '🍚' },
  { id: 14, name: 'Huile d’olive', category: 'Épicerie', priceCents: 899, unit: '75 cl', emoji: '🫒' },
  { id: 15, name: 'Café moulu', category: 'Épicerie', priceCents: 459, unit: '250 g', emoji: '☕' },
  { id: 16, name: 'Eau minérale', category: 'Boissons', priceCents: 319, unit: '6 x 1,5 L', emoji: '💧' },
  { id: 17, name: 'Jus d’orange', category: 'Boissons', priceCents: 289, unit: '1 L', emoji: '🧃' },
  { id: 18, name: 'Dentifrice', category: 'Hygiène', priceCents: 219, unit: '75 ml', emoji: '🪥' },
  { id: 19, name: 'Savon liquide', category: 'Hygiène', priceCents: 249, unit: '300 ml', emoji: '🧼' },
];
