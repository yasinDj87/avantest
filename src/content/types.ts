export type PageSlug =
  | 'home'
  | 'catalog'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'auth';

export interface NavLinkItem {
  label: string;
  to: string;
  showCartBadge?: boolean;
}

export interface HeaderContent {
  brandName: string;
  brandAlt: string;
  logoUrl: string;
  navLinks: NavLinkItem[];
  telegramButtonText: string;
  adminButtonText: string;
  accountAriaLabel: string;
}

export interface FooterContent {
  brandTitle: string;
  description: string;
  quickLinksTitle: string;
  links: NavLinkItem[];
  adminLinkLabel: string;
  copyrightText: string;
}

export interface BenefitItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaTarget: string;
  heroImage: string;
  campaign1Eyebrow: string;
  campaign1Title: string;
  campaign1Desc: string;
  campaign1CtaText: string;
  campaign1ProductId: number;
  campaign1Image: string;
  campaign2Eyebrow: string;
  campaign2Title: string;
  campaign2Desc: string;
  campaign2CtaText: string;
  campaign2ProductId: number;
  campaign2Image: string;
  featuredProductIds: number[];
  aboutTitle: string;
  aboutBody: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  faqs: FaqItem[];
  footerAbout: string;
  footerCopyright: string;
  instagramUrl: string;
  telegramUrl: string;
}

export interface HomePageContent {
  categoriesEyebrow: string;
  categoriesHeading: string;
  viewAllText: string;
  featuredEyebrow: string;
  featuredHeading: string;
  popularEyebrow: string;
  popularHeading: string;
  benefits: BenefitItem[];
  aboutEyebrow: string;
  contactEyebrow: string;
  contactHeading: string;
  contactDescription: string;
  contactTelegramCta: string;
  contactNameLabel: string;
  contactNamePlaceholder: string;
  contactHandleLabel: string;
  contactHandlePlaceholder: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmitText: string;
  contactFeedbackText: string;
  faqEyebrow: string;
  faqHeading: string;
}

export interface CatalogPageContent {
  badgeLabel: string;
  heading: string;
  subtitle: string;
  countLabel: string;
  countUnit: string;
  shippingLabel: string;
  shippingValue: string;
  searchPlaceholder: string;
  priceFilterLabel: string;
  priceOptions: { value: 'all' | 'under-1b' | '1b-2b' | 'over-2b'; label: string }[];
  sortLabel: string;
  sortOptions: { value: 'bestselling' | 'newest' | 'cheapest' | 'expensive'; label: string }[];
  allCategoriesLabel: string;
  inStockToggleLabel: string;
  emptyTitle: string;
  emptySubtitle: string;
  resetFiltersText: string;
}

export interface ProductDetailPageContent {
  homeCrumbLabel: string;
  collectionPrefix: string;
  inStockSuffix: string;
  outOfStockLabel: string;
  specialPriceLabel: string;
  discountBadgeSuffix: string;
  quantityLabel: string;
  addToCartLabel: string;
  addedToCartLabel: string;
  buyTelegramLabel: string;
  trustBadges: { icon: string; label: string }[];
  tabs: {
    features: string;
    specs: string;
    description: string;
    reviews: string;
  };
  featureCards: { icon: string; title: string; description: string; hasGauge?: boolean }[];
  descriptionHeading: string;
  craftsmanshipImage: string;
  craftsmanshipAlt: string;
  verifiedBuyerLabel: string;
  guestBuyerLabel: string;
  relatedHeading: string;
  viewAllLabel: string;
  defaultReviews: ProductReview[];
}

export interface CartPageContent {
  brandEyebrow: string;
  stepLabel: string;
  heading: string;
  trustNotice: string;
  collectionPrefix: string;
  unitPriceLabel: string;
  currencyUnit: string;
  emptyTitle: string;
  emptySubtitle: string;
  emptyCtaText: string;
  summaryHeading: string;
  itemsCountSuffix: string;
  subtotalLabel: string;
  vipDiscountLabel: string;
  shippingLabel: string;
  freeShippingLabel: string;
  finalTotalLabel: string;
  checkoutCtaText: string;
  continueShoppingText: string;
  secureNoticeText: string;
}

export interface CheckoutPageContent {
  brandEyebrow: string;
  stepText: string;
  heading: string;
  steps: string[];
  emptyHeading: string;
  emptyCtaText: string;
  customerSectionTitle: string;
  customerSectionSubtitle: string;
  customerSectionIndex: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  provinceLabel: string;
  provinces: string[];
  cityLabel: string;
  addressLabel: string;
  addressPlaceholder: string;
  postalCodeLabel: string;
  noteLabel: string;
  notePlaceholder: string;
  shippingSectionTitle: string;
  shippingSectionSubtitle: string;
  shippingSectionIndex: string;
  standardShippingTitle: string;
  freeLabel: string;
  expressShippingTitle: string;
  freeVipLabel: string;
  paymentSectionTitle: string;
  paymentSectionSubtitle: string;
  paymentSectionIndex: string;
  shaparakTitle: string;
  shaparakSubtitle: string;
  codTitle: string;
  codSubtitle: string;
  summaryTitle: string;
  itemsCountSuffix: string;
  quantityPrefix: string;
  couponLabel: string;
  couponPlaceholder: string;
  couponApplyText: string;
  subtotalLabel: string;
  shippingCostLabel: string;
  discountLabel: string;
  finalPayableLabel: string;
  submitOrderText: string;
  authenticityBadge: string;
  encryptionBadge: string;
  modalTitle: string;
  modalTrackingPrefix: string;
  modalBody: string;
  modalViewCatalogText: string;
  modalGoHomeText: string;
}

export interface AuthPageContent {
  brandName: string;
  brandSubtitle: string;
  badgeText: string;
  loginHeading: string;
  loginSubheading: string;
  registerHeading: string;
  registerSubheading: string;
  loginTabLabel: string;
  registerTabLabel: string;
  loginIdentifierLabel: string;
  loginIdentifierPlaceholder: string;
  passwordLabel: string;
  forgotPasswordLabel: string;
  forgotPasswordToast: string;
  loginSubmitLabel: string;
  registerNameLabel: string;
  registerNamePlaceholder: string;
  registerMobileLabel: string;
  registerMobilePlaceholder: string;
  registerEmailLabel: string;
  registerEmailPlaceholder: string;
  registerConfirmPasswordLabel: string;
  registerSubmitLabel: string;
  footerTrustLabel: string;
  swissMadeLabel: string;
  showcaseImage: string;
  showcaseBadge: string;
  showcaseTitle: string;
  showcaseDescription: string;
  backHomeLabel: string;
}

export interface PageContentMap {
  home: HomePageContent;
  catalog: CatalogPageContent;
  'product-detail': ProductDetailPageContent;
  cart: CartPageContent;
  checkout: CheckoutPageContent;
  auth: AuthPageContent;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: number;
  brand?: string;
  sku: string;
  modelCode: string;
  slug: string;
  name: string;
  category: string;
  shortDesc: string;
  fullDesc: string;
  disclaimer?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  stockCount: number;
  status: 'فعال' | 'پیش‌نویس' | 'ناموجود';
  featured?: boolean;
  bestsellerScore: number;
  isNew?: boolean;
  badgeText?: string;
  image: string;
  gallery: string[];
  telegramUrl: string;
  seoTitle?: string;
  metaDescription?: string;
  imageAlt?: string;
  specs: ProductSpec[];
  reviews: ProductReview[];
}

export interface Category {
  id: string;
  name: string;
  subtitle: string;
  slug: string;
  icon: string;
  image: string;
  productCount: number;
  order: number;
  active: boolean;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderTimelineEvent {
  title: string;
  timestamp: string;
  tone: 'gold' | 'primary' | 'muted';
}

export interface Order {
  id: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  postalCode: string;
  date: string;
  time: string;
  totalAmount: number;
  paymentStatus: 'پرداخت شده' | 'در انتظار' | 'ناموفق';
  orderStatus: 'جدید' | 'در حال پردازش' | 'ارسال شده' | 'تحویل شده' | 'لغو شده';
  shippingStatus: 'آماده‌سازی' | 'ارسال شده' | 'تحویل مشتری' | 'لغو ارسال';
  shippingMethod: string;
  paymentMethod: string;
  items: OrderItem[];
  timeline: OrderTimelineEvent[];
  adminNote: string;
}

export interface CustomerOrderSummary {
  id: string;
  date: string;
  item: string;
  price: string;
  state: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  ordersCount: number;
  totalSpent: number;
  lastOrder: string;
  status: 'active' | 'blocked';
  joined: string;
  points: number;
  vip: boolean;
  addresses: string[];
  orders: CustomerOrderSummary[];
  note: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  startDate: string;
  endDate: string;
  usedCount: number;
  usageLimit: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  scope: string;
  status: 'active' | 'expired' | 'inactive';
}

export interface StoreSettings {
  storeName: string;
  brandEnglishName: string;
  currency: 'IRT' | 'IRR';
  supportEmail: string;
  boutiquePhone: string;
  boutiqueAddress: string;
  orderPrefix: string;
  defaultOrderStatus: 'pending' | 'processing' | 'paid';
  autoInvoicePdf: boolean;
  standardShippingEnabled: boolean;
  standardShippingCost: number;
  standardShippingEta: string;
  expressShippingEnabled: boolean;
  expressShippingCost: number;
  expressShippingEta: string;
  freeShippingThreshold: number;
  shaparakEnabled: boolean;
  codEnabled: boolean;
  otpAuthEnabled: boolean;
  guestCheckoutEnabled: boolean;
  showOrderHistory: boolean;
  productsPerPage: number;
  defaultSort: string;
  showFeaturedSection: boolean;
  showStockBadges: boolean;
  telegramSupportUrl: string;
  telegramChannelUrl: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  productSeoTemplate: string;
  categorySeoTemplate: string;
  slugMode: 'english' | 'persian';
  defaultAltTemplate: string;
  searchIndexing: boolean;
  ogTitle: string;
  ogImage: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  avatarUrl: string;
  addresses: string[];
  vipTier: string;
  joinedDate: string;
}

export interface UserAuthState {
  isAuthenticated: boolean;
  profile: UserProfile;
  wishlistIds: number[];
}

export interface AdminAuthState {
  isAuthenticated: boolean;
  email: string;
}

export interface StoreSnapshot {
  pages: PageContentMap;
  siteContent: SiteContent;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  customers: Customer[];
  discounts: DiscountCode[];
  userAuth: UserAuthState;
  adminAuth: AdminAuthState;
}
