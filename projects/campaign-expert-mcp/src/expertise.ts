// Advertising rules of thumb per product type. Planning suggestions, not measured performance.

export type Medium =
  | 'tv' | 'radio' | 'web' | 'searchEngines'
  | 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'linkedin' | 'x' | 'snapchat' | 'pinterest'
  | 'press' | 'outdoor' | 'cinema' | 'email';

export interface ProductExpertise {
  id: string;
  label: string;
  keywords: string[];
  audience: { minAge: number; maxAge: number; profile: string; interests: string[] };
  bestDays: string[];
  bestHours: { slot: string; hours: string; why: string }[];
  // Ordered from most to least recommended; shares sum to 100.
  media: { medium: Medium; share: number; why: string }[];
  tips: string[];
}

export const PRODUCT_TYPES: ProductExpertise[] = [
  {
    id: 'fashion',
    label: 'Fashion, shoes and accessories',
    keywords: ['fashion', 'mode', 'shoe', 'chaussure', 'sneaker', 'basket', 'snickers', 'clothing', 'vêtement', 'apparel', 'bag', 'sac', 'jewel', 'bijou', 'watch', 'montre'],
    audience: { minAge: 16, maxAge: 34, profile: 'Young, style-conscious mobile shoppers', interests: ['streetwear', 'influencers', 'sport', 'music'] },
    bestDays: ['fri', 'sat', 'sun'],
    bestHours: [
      { slot: 'commute', hours: '17:00 - 19:00', why: 'Scrolling on the way home' },
      { slot: 'late', hours: '20:00 - 23:00', why: 'Evening social browsing and impulse purchases' },
    ],
    media: [
      { medium: 'instagram', share: 30, why: 'Visual product discovery and shoppable posts' },
      { medium: 'tiktok', share: 25, why: 'Trends and creator content reach under-25s' },
      { medium: 'web', share: 15, why: 'Retargeting product viewers' },
      { medium: 'youtube', share: 10, why: 'Lookbooks and unboxing videos' },
      { medium: 'snapchat', share: 10, why: 'Very young audience' },
      { medium: 'pinterest', share: 10, why: 'Style inspiration with purchase intent' },
    ],
    tips: ['Use vertical video creatives', 'Work with micro-influencers', 'Push weekend drops'],
  },
  {
    id: 'beauty',
    label: 'Beauty and cosmetics',
    keywords: ['beauty', 'beauté', 'cosmetic', 'cosmétique', 'makeup', 'maquillage', 'perfume', 'parfum', 'skincare', 'soin', 'cream', 'crème', 'hydrat', 'shampoo', 'shampoing'],
    audience: { minAge: 18, maxAge: 45, profile: 'Mostly women interested in self-care', interests: ['beauty tutorials', 'wellness', 'fashion'] },
    bestDays: ['wed', 'thu', 'sun'],
    bestHours: [
      { slot: 'early', hours: '07:00 - 09:00', why: 'Morning routine' },
      { slot: 'late', hours: '20:00 - 23:00', why: 'Evening tutorials and browsing' },
    ],
    media: [
      { medium: 'instagram', share: 35, why: 'Before/after visuals and influencers' },
      { medium: 'tiktok', share: 20, why: 'Viral routines and reviews' },
      { medium: 'youtube', share: 15, why: 'Long-form tutorials' },
      { medium: 'pinterest', share: 10, why: 'Inspiration boards' },
      { medium: 'web', share: 10, why: 'Retargeting' },
      { medium: 'press', share: 10, why: 'Women\'s magazines for premium positioning' },
    ],
    tips: ['Show the product in use', 'Run gifting campaigns before Mother\'s Day and Christmas'],
  },
  {
    id: 'food',
    label: 'Food, drinks and grocery',
    keywords: ['food', 'alimentaire', 'grocery', 'courses', 'drink', 'boisson', 'snack', 'restaurant', 'beer', 'bière', 'wine', 'vin', 'cheese', 'fromage', 'chocolate', 'chocolat'],
    audience: { minAge: 25, maxAge: 65, profile: 'Households and family purchase decision makers', interests: ['cooking', 'family', 'local products'] },
    bestDays: ['wed', 'thu', 'fri', 'sat'],
    bestHours: [
      { slot: 'workday', hours: '11:00 - 13:00', why: 'Before lunch, meal planning' },
      { slot: 'commute', hours: '17:00 - 19:00', why: 'Before evening shopping' },
    ],
    media: [
      { medium: 'tv', share: 30, why: 'Mass reach of households at prime time' },
      { medium: 'facebook', share: 20, why: 'Families and local targeting' },
      { medium: 'instagram', share: 15, why: 'Appetizing visuals and recipes' },
      { medium: 'outdoor', share: 15, why: 'Reminder near points of sale' },
      { medium: 'radio', share: 10, why: 'Drive-time reach before shopping' },
      { medium: 'web', share: 10, why: 'Drive-to-store and online grocery' },
    ],
    tips: ['Target the days before the weekend shopping trip', 'Use geotargeting around stores'],
  },
  {
    id: 'tech',
    label: 'Consumer electronics and gadgets',
    keywords: ['tech', 'electronic', 'électronique', 'phone', 'téléphone', 'smartphone', 'laptop', 'ordinateur', 'headphone', 'casque', 'console', 'gadget', 'tv set', 'téléviseur'],
    audience: { minAge: 18, maxAge: 49, profile: 'Early adopters comparing specs and prices', interests: ['technology', 'gaming', 'reviews'] },
    bestDays: ['tue', 'wed', 'thu', 'sun'],
    bestHours: [
      { slot: 'workday', hours: '12:00 - 14:00', why: 'Lunch-break research' },
      { slot: 'late', hours: '20:00 - 00:00', why: 'Evening comparisons and purchases' },
    ],
    media: [
      { medium: 'youtube', share: 30, why: 'Reviews and demos drive decisions' },
      { medium: 'searchEngines', share: 25, why: 'High purchase intent searches' },
      { medium: 'web', share: 20, why: 'Tech sites and retargeting' },
      { medium: 'x', share: 10, why: 'Launch buzz with tech enthusiasts' },
      { medium: 'instagram', share: 15, why: 'Lifestyle product shots' },
    ],
    tips: ['Lead with one key benefit', 'Peak around Black Friday and launches'],
  },
  {
    id: 'b2b-software',
    label: 'B2B software and professional services',
    keywords: ['b2b', 'saas', 'software', 'logiciel', 'erp', 'crm', 'cloud', 'consulting', 'conseil', 'enterprise', 'entreprise', 'security', 'sécurité'],
    audience: { minAge: 28, maxAge: 60, profile: 'Managers and decision makers at companies', interests: ['business', 'productivity', 'industry news'] },
    bestDays: ['tue', 'wed', 'thu'],
    bestHours: [
      { slot: 'early', hours: '07:30 - 09:00', why: 'Professional news before work' },
      { slot: 'workday', hours: '09:00 - 16:00', why: 'Business hours research' },
    ],
    media: [
      { medium: 'linkedin', share: 40, why: 'Job-title and company targeting' },
      { medium: 'searchEngines', share: 30, why: 'Solution-intent searches' },
      { medium: 'web', share: 15, why: 'Trade publications and retargeting' },
      { medium: 'email', share: 10, why: 'Sponsored newsletters' },
      { medium: 'youtube', share: 5, why: 'Product demos and webinars' },
    ],
    tips: ['Avoid weekends', 'Offer a demo, white paper or webinar'],
  },
  {
    id: 'automotive',
    label: 'Cars and mobility',
    keywords: ['car', 'voiture', 'auto', 'vehicle', 'véhicule', 'electric', 'électrique', 'scooter', 'bike', 'vélo', 'moto'],
    audience: { minAge: 25, maxAge: 65, profile: 'Drivers in a buying cycle, often households', interests: ['cars', 'travel', 'family'] },
    bestDays: ['thu', 'fri', 'sat', 'sun'],
    bestHours: [
      { slot: 'commute', hours: '07:00 - 09:00 / 17:00 - 19:00', why: 'Drivers listening to the radio' },
      { slot: 'late', hours: '20:00 - 22:30', why: 'TV prime time' },
    ],
    media: [
      { medium: 'tv', share: 35, why: 'Brand image and mass reach' },
      { medium: 'radio', share: 15, why: 'Reaches drivers while driving' },
      { medium: 'youtube', share: 15, why: 'Test drives and reviews' },
      { medium: 'searchEngines', share: 15, why: 'Model and dealership searches' },
      { medium: 'outdoor', share: 10, why: 'Roadside billboards' },
      { medium: 'facebook', share: 10, why: 'Local dealership offers' },
    ],
    tips: ['Promote test drives on weekends', 'Localize by dealership'],
  },
  {
    id: 'kids',
    label: 'Toys and children products',
    keywords: ['toy', 'jouet', 'kid', 'enfant', 'baby', 'bébé', 'child', 'game for kids', 'puériculture'],
    audience: { minAge: 25, maxAge: 45, profile: 'Parents and grandparents (never target children directly)', interests: ['parenting', 'family activities', 'education'] },
    bestDays: ['wed', 'sat', 'sun'],
    bestHours: [
      { slot: 'late', hours: '20:30 - 22:30', why: 'Parents relax after bedtime' },
      { slot: 'workday', hours: '13:00 - 14:00', why: 'Lunch-break gift research' },
    ],
    media: [
      { medium: 'tv', share: 30, why: 'Family reach, especially before Christmas' },
      { medium: 'facebook', share: 25, why: 'Parent communities' },
      { medium: 'youtube', share: 15, why: 'Family content (respect child-safety rules)' },
      { medium: 'instagram', share: 15, why: 'Parenting influencers' },
      { medium: 'web', share: 15, why: 'Retargeting gift shoppers' },
    ],
    tips: ['Target parents, not children', 'Heavy weight in November and December'],
  },
  {
    id: 'travel',
    label: 'Travel and leisure',
    keywords: ['travel', 'voyage', 'hotel', 'hôtel', 'flight', 'vol', 'holiday', 'vacances', 'trip', 'séjour', 'ski', 'tourism', 'tourisme'],
    audience: { minAge: 25, maxAge: 60, profile: 'Couples and families planning trips', interests: ['travel', 'outdoors', 'gastronomy'] },
    bestDays: ['sun', 'mon', 'tue'],
    bestHours: [
      { slot: 'workday', hours: '12:00 - 14:00', why: 'Lunch-break holiday planning' },
      { slot: 'late', hours: '20:00 - 23:00', why: 'Booking with the partner in the evening' },
    ],
    media: [
      { medium: 'instagram', share: 25, why: 'Inspirational destination visuals' },
      { medium: 'searchEngines', share: 25, why: 'Destination and price searches' },
      { medium: 'youtube', share: 15, why: 'Destination videos' },
      { medium: 'facebook', share: 15, why: 'Families and retargeting' },
      { medium: 'pinterest', share: 10, why: 'Trip planning boards' },
      { medium: 'email', share: 10, why: 'Last-minute offers' },
    ],
    tips: ['Start 6 to 10 weeks before the season', 'Sunday evening is a booking peak'],
  },
  {
    id: 'finance',
    label: 'Banking, insurance and finance',
    keywords: ['bank', 'banque', 'insurance', 'assurance', 'credit', 'crédit', 'loan', 'prêt', 'invest', 'mutuelle', 'savings', 'épargne'],
    audience: { minAge: 25, maxAge: 65, profile: 'Working adults with financial decisions to make', interests: ['personal finance', 'real estate', 'business news'] },
    bestDays: ['mon', 'tue', 'wed', 'thu'],
    bestHours: [
      { slot: 'early', hours: '07:00 - 09:00', why: 'Morning news consumption' },
      { slot: 'workday', hours: '12:00 - 14:00', why: 'Lunch-break comparisons' },
    ],
    media: [
      { medium: 'searchEngines', share: 30, why: 'Comparison and quote searches' },
      { medium: 'tv', share: 25, why: 'Trust and brand awareness' },
      { medium: 'facebook', share: 15, why: 'Life-event targeting' },
      { medium: 'linkedin', share: 10, why: 'Professionals and business owners' },
      { medium: 'radio', share: 10, why: 'Morning news programmes' },
      { medium: 'press', share: 10, why: 'Economic press credibility' },
    ],
    tips: ['Follow financial advertising regulations', 'Highlight a simulator or quote'],
  },
  {
    id: 'gaming',
    label: 'Video games and entertainment',
    keywords: ['video game', 'jeu vidéo', 'gaming', 'esport', 'streaming', 'movie', 'film', 'series', 'série', 'concert', 'music', 'musique'],
    audience: { minAge: 15, maxAge: 35, profile: 'Gamers and entertainment fans', interests: ['gaming', 'streaming', 'pop culture'] },
    bestDays: ['fri', 'sat', 'sun'],
    bestHours: [
      { slot: 'late', hours: '19:00 - 01:00', why: 'Evening play and streaming sessions' },
    ],
    media: [
      { medium: 'youtube', share: 30, why: 'Trailers and gameplay' },
      { medium: 'tiktok', share: 20, why: 'Clips and trends' },
      { medium: 'x', share: 15, why: 'Community and launch buzz' },
      { medium: 'web', share: 15, why: 'Gaming sites and streaming platforms' },
      { medium: 'cinema', share: 10, why: 'Big launches and movie releases' },
      { medium: 'snapchat', share: 10, why: 'Teen reach' },
    ],
    tips: ['Concentrate spend around release day', 'Partner with streamers'],
  },
  {
    id: 'luxury',
    label: 'Luxury and premium goods',
    keywords: ['luxury', 'luxe', 'premium', 'haute couture', 'champagne', 'high-end', 'haut de gamme'],
    audience: { minAge: 30, maxAge: 65, profile: 'Affluent buyers looking for exclusivity', interests: ['art', 'travel', 'gastronomy', 'fashion'] },
    bestDays: ['thu', 'fri', 'sat'],
    bestHours: [
      { slot: 'late', hours: '19:00 - 22:00', why: 'Leisure time, inspiration' },
    ],
    media: [
      { medium: 'press', share: 25, why: 'Premium magazines' },
      { medium: 'instagram', share: 25, why: 'Aspirational imagery' },
      { medium: 'outdoor', share: 20, why: 'Prestige locations' },
      { medium: 'cinema', share: 15, why: 'Immersive brand films' },
      { medium: 'youtube', share: 15, why: 'Brand storytelling' },
    ],
    tips: ['Favor quality placements over volume', 'Avoid discount messaging'],
  },
  {
    id: 'home',
    label: 'Home, furniture and DIY',
    keywords: ['home', 'maison', 'furniture', 'meuble', 'diy', 'bricolage', 'garden', 'jardin', 'decoration', 'décoration', 'kitchen', 'cuisine'],
    audience: { minAge: 28, maxAge: 65, profile: 'Homeowners and new movers', interests: ['decoration', 'gardening', 'renovation'] },
    bestDays: ['thu', 'fri', 'sat', 'sun'],
    bestHours: [
      { slot: 'late', hours: '20:00 - 22:30', why: 'Evening project planning' },
      { slot: 'early', hours: '08:00 - 10:00', why: 'Weekend morning before store visits' },
    ],
    media: [
      { medium: 'pinterest', share: 20, why: 'Decoration ideas with intent' },
      { medium: 'facebook', share: 20, why: 'Homeowners and local stores' },
      { medium: 'instagram', share: 20, why: 'Home inspiration' },
      { medium: 'tv', share: 15, why: 'Seasonal mass reach (spring, back-to-school)' },
      { medium: 'searchEngines', share: 15, why: 'Product searches' },
      { medium: 'email', share: 10, why: 'Seasonal promotions' },
    ],
    tips: ['Peak in spring for garden and DIY', 'Promote weekend store visits'],
  },
  {
    id: 'sport',
    label: 'Sport, fitness and health',
    keywords: ['sport', 'fitness', 'gym', 'salle de sport', 'running', 'health', 'santé', 'wellness', 'bien-être', 'nutrition', 'yoga'],
    audience: { minAge: 18, maxAge: 45, profile: 'Active people and those starting a routine', interests: ['fitness', 'running', 'healthy food'] },
    bestDays: ['sun', 'mon', 'tue'],
    bestHours: [
      { slot: 'early', hours: '06:00 - 08:00', why: 'Morning workout motivation' },
      { slot: 'commute', hours: '17:00 - 19:00', why: 'After-work training decisions' },
    ],
    media: [
      { medium: 'instagram', share: 30, why: 'Fitness influencers' },
      { medium: 'youtube', share: 20, why: 'Workout videos' },
      { medium: 'tiktok', share: 15, why: 'Challenges' },
      { medium: 'facebook', share: 15, why: 'Local clubs and gyms' },
      { medium: 'outdoor', share: 10, why: 'Near gyms and transport' },
      { medium: 'web', share: 10, why: 'Retargeting' },
    ],
    tips: ['Peak in January and September', 'Sunday evening is a resolution moment'],
  },
];

export const GENERAL: ProductExpertise = {
  id: 'general',
  label: 'General consumer product',
  keywords: [],
  audience: { minAge: 25, maxAge: 54, profile: 'Broad adult consumers', interests: [] },
  bestDays: ['wed', 'thu', 'fri', 'sat'],
  bestHours: [
    { slot: 'workday', hours: '12:00 - 14:00', why: 'Lunch-break browsing' },
    { slot: 'late', hours: '20:00 - 22:30', why: 'Evening prime time' },
  ],
  media: [
    { medium: 'facebook', share: 25, why: 'Broad adult reach' },
    { medium: 'instagram', share: 20, why: 'Visual awareness' },
    { medium: 'searchEngines', share: 20, why: 'Capture intent' },
    { medium: 'web', share: 20, why: 'Display and retargeting' },
    { medium: 'youtube', share: 15, why: 'Video awareness' },
  ],
  tips: ['Refine once the product type is known', 'Test creatives in the first week'],
};

export function findProductType(product: string, productType?: string): ProductExpertise {
  const byId = PRODUCT_TYPES.find((type) => type.id === productType);
  if (byId) return byId;
  // Keywords match at a word start, so "car" finds "cars" but not "scarf".
  const matches = (keyword: string) => new RegExp(`(^|[^\\p{L}])${keyword}`, 'iu').test(product);
  return PRODUCT_TYPES.find((type) => type.keywords.some(matches)) ?? GENERAL;
}
