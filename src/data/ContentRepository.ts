import {
  INITIAL_CART,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_DISCOUNTS,
  INITIAL_ORDERS,
  INITIAL_PAGES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_SITE_CONTENT,
  INITIAL_USER_PROFILE,
} from '../content';
import type {
  AdminAuthState,
  CartItem,
  Category,
  Customer,
  DiscountCode,
  Order,
  OrderItem,
  PageContentMap,
  PageSlug,
  Product,
  SiteContent,
  StoreSettings,
  StoreSnapshot,
  UserAuthState,
  UserProfile,
} from '../content/types';
import { formatPrice, toPersianDigits } from '../utils/persian';

export interface CreateOrderInput {
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  postalCode: string;
  note?: string;
  shippingMethod: 'vip' | 'express';
  paymentMethod: 'shaparak' | 'cod';
  couponCode?: string;
}

export interface CouponValidationResult {
  valid: boolean;
  message: string;
  discountAmount: number;
  coupon?: DiscountCode;
}

export interface LoginUserInput {
  identifier: string;
}

export interface RegisterUserInput {
  name: string;
  phone: string;
  email: string;
}

export interface ContentRepository {
  getSnapshot(): StoreSnapshot;

  // Editable Pages Content
  getPage<K extends PageSlug>(slug: K): PageContentMap[K];
  updatePage<K extends PageSlug>(slug: K, data: Partial<PageContentMap[K]>): PageContentMap[K];

  // Site Hero / Campaigns / About / Contact / FAQ / Footer
  getSiteContent(): SiteContent;
  updateSiteContent(patch: Partial<SiteContent>): SiteContent;

  // Store & SEO Settings
  getSettings(): StoreSettings;
  updateSettings(patch: Partial<StoreSettings>): StoreSettings;

  // Products
  listProducts(): Product[];
  getProduct(id: number): Product | undefined;
  createProduct(data: Omit<Product, 'id'>): Product;
  updateProduct(id: number, data: Partial<Product>): Product | undefined;
  deleteProduct(id: number): void;

  // Categories
  listCategories(): Category[];
  saveCategory(category: Category): Category;
  deleteCategory(id: string): void;

  // Orders
  listOrders(): Order[];
  createOrder(input: CreateOrderInput): Order;
  updateOrder(id: string, patch: Partial<Order>): Order | undefined;

  // Customers
  listCustomers(): Customer[];
  updateCustomer(id: number, patch: Partial<Customer>): Customer | undefined;

  // Discounts
  listDiscounts(): DiscountCode[];
  saveDiscount(discount: DiscountCode): DiscountCode;
  deleteDiscount(id: string): void;
  validateCoupon(code: string, subtotal: number): CouponValidationResult;

  // Cart
  getCart(): CartItem[];
  setCart(items: CartItem[]): CartItem[];

  // User Auth, Profile & Wishlist (Client-side Demo)
  getUserAuth(): UserAuthState;
  loginUser(input: LoginUserInput): UserAuthState;
  registerUser(input: RegisterUserInput): UserAuthState;
  logoutUser(): UserAuthState;
  updateUserProfile(patch: Partial<UserProfile>): UserAuthState;
  addUserAddress(address: string): UserAuthState;
  removeUserAddress(index: number): UserAuthState;
  toggleWishlist(productId: number): UserAuthState;

  // Demo Admin Auth (Not production-grade security)
  getAdminAuth(): AdminAuthState;
  loginAdmin(email: string, password: string): { ok: boolean; message: string; state: AdminAuthState };
  logoutAdmin(): AdminAuthState;

  // Reset
  resetAll(): StoreSnapshot;
}

const STORAGE_KEY = 'avan_boutique_repository_v3';

// Demo admin credentials for local preview only (NOT production-grade security)
export const DEMO_ADMIN_EMAIL = 'admin@avan.ir';
export const DEMO_ADMIN_PASSWORD = 'avan2026';

function sanitizeCartItems(items: CartItem[], products: Product[]): CartItem[] {
  const merged = new Map<number, number>();
  for (const item of items) {
    if (!item || typeof item.productId !== 'number' || !Number.isFinite(item.quantity)) {
      continue;
    }
    const product = products.find((p) => p.id === item.productId);
    if (!product || product.status === 'پیش‌نویس' || product.status === 'ناموجود' || product.stockCount <= 0) {
      continue;
    }
    const cleanQty = Math.floor(item.quantity);
    if (cleanQty <= 0) continue;
    const prev = merged.get(product.id) ?? 0;
    const clamped = Math.min(product.stockCount, prev + cleanQty);
    merged.set(product.id, clamped);
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

function createSeedSnapshot(): StoreSnapshot {
  return {
    pages: structuredClone(INITIAL_PAGES),
    siteContent: structuredClone(INITIAL_SITE_CONTENT),
    settings: structuredClone(INITIAL_SETTINGS),
    categories: structuredClone(INITIAL_CATEGORIES),
    products: structuredClone(INITIAL_PRODUCTS),
    cart: structuredClone(INITIAL_CART),
    orders: structuredClone(INITIAL_ORDERS),
    customers: structuredClone(INITIAL_CUSTOMERS),
    discounts: structuredClone(INITIAL_DISCOUNTS),
    userAuth: {
      isAuthenticated: false,
      profile: structuredClone(INITIAL_USER_PROFILE),
      wishlistIds: [1, 3],
    },
    adminAuth: {
      isAuthenticated: false,
      email: '',
    },
  };
}

export class LocalStorageContentRepository implements ContentRepository {
  private state: StoreSnapshot;

  constructor() {
    this.state = this.load();
  }

  private load(): StoreSnapshot {
    const seed = createSeedSnapshot();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return seed;
      const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
      const loadedProducts = Array.isArray(parsed.products)
        ? parsed.products.map((prod) => {
            const seedMatch = seed.products.find((sp) => sp.id === prod.id);
            if (!seedMatch) return prod;
            const usesOldSrcPath =
              typeof prod.image === 'string' && prod.image.includes('/src/assets/images/');
            return {
              ...prod,
              image: usesOldSrcPath || !prod.image ? seedMatch.image : prod.image,
              gallery:
                Array.isArray(prod.gallery) &&
                prod.gallery.some((g) => g.includes('/src/assets/images/'))
                  ? seedMatch.gallery
                  : prod.gallery,
            };
          })
        : seed.products;
      const rawCart = Array.isArray(parsed.cart) ? parsed.cart : seed.cart;
      const validIds = new Set(loadedProducts.map((p) => p.id));

      return {
        pages: {
          home: { ...seed.pages.home, ...(parsed.pages?.home ?? {}) },
          catalog: { ...seed.pages.catalog, ...(parsed.pages?.catalog ?? {}) },
          'product-detail': {
            ...seed.pages['product-detail'],
            ...(parsed.pages?.['product-detail'] ?? {}),
          },
          cart: { ...seed.pages.cart, ...(parsed.pages?.cart ?? {}) },
          checkout: { ...seed.pages.checkout, ...(parsed.pages?.checkout ?? {}) },
          auth: { ...seed.pages.auth, ...(parsed.pages?.auth ?? {}) },
        },
        siteContent: { ...seed.siteContent, ...(parsed.siteContent ?? {}) },
        settings: { ...seed.settings, ...(parsed.settings ?? {}) },
        categories: Array.isArray(parsed.categories) ? parsed.categories : seed.categories,
        products: loadedProducts,
        cart: sanitizeCartItems(rawCart, loadedProducts),
        orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
        customers: Array.isArray(parsed.customers) ? parsed.customers : seed.customers,
        discounts: Array.isArray(parsed.discounts) ? parsed.discounts : seed.discounts,
        userAuth: {
          isAuthenticated: Boolean(parsed.userAuth?.isAuthenticated),
          profile: { ...seed.userAuth.profile, ...(parsed.userAuth?.profile ?? {}) },
          wishlistIds: Array.isArray(parsed.userAuth?.wishlistIds)
            ? parsed.userAuth.wishlistIds.filter((id) => validIds.has(id))
            : seed.userAuth.wishlistIds.filter((id) => validIds.has(id)),
        },
        adminAuth: {
          isAuthenticated: Boolean(parsed.adminAuth?.isAuthenticated),
          email: parsed.adminAuth?.email ?? '',
        },
      };
    } catch {
      return seed;
    }
  }

  private persist(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors in preview environments
    }
  }

  getSnapshot(): StoreSnapshot {
    return structuredClone(this.state);
  }

  getPage<K extends PageSlug>(slug: K): PageContentMap[K] {
    return structuredClone(this.state.pages[slug]);
  }

  updatePage<K extends PageSlug>(slug: K, data: Partial<PageContentMap[K]>): PageContentMap[K] {
    this.state.pages[slug] = { ...this.state.pages[slug], ...data };
    this.persist();
    return structuredClone(this.state.pages[slug]);
  }

  getSiteContent(): SiteContent {
    return structuredClone(this.state.siteContent);
  }

  updateSiteContent(patch: Partial<SiteContent>): SiteContent {
    this.state.siteContent = { ...this.state.siteContent, ...patch };
    this.persist();
    return structuredClone(this.state.siteContent);
  }

  getSettings(): StoreSettings {
    return structuredClone(this.state.settings);
  }

  updateSettings(patch: Partial<StoreSettings>): StoreSettings {
    this.state.settings = { ...this.state.settings, ...patch };
    this.persist();
    return structuredClone(this.state.settings);
  }

  listProducts(): Product[] {
    return structuredClone(this.state.products);
  }

  getProduct(id: number): Product | undefined {
    const found = this.state.products.find((p) => p.id === id);
    return found ? structuredClone(found) : undefined;
  }

  createProduct(data: Omit<Product, 'id'>): Product {
    const nextId =
      this.state.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const created: Product = { ...structuredClone(data), id: nextId };
    this.state.products = [created, ...this.state.products];
    this.persist();
    return structuredClone(created);
  }

  updateProduct(id: number, data: Partial<Product>): Product | undefined {
    const idx = this.state.products.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    const updated: Product = { ...this.state.products[idx], ...structuredClone(data), id };
    this.state.products[idx] = updated;
    this.state.cart = sanitizeCartItems(this.state.cart, this.state.products);
    this.persist();
    return structuredClone(updated);
  }

  deleteProduct(id: number): void {
    this.state.products = this.state.products.filter((p) => p.id !== id);
    this.state.cart = this.state.cart.filter((item) => item.productId !== id);
    this.state.userAuth.wishlistIds = this.state.userAuth.wishlistIds.filter((wid) => wid !== id);
    this.state.siteContent.featuredProductIds = this.state.siteContent.featuredProductIds.filter(
      (fid) => fid !== id
    );
    this.persist();
  }

  listCategories(): Category[] {
    return structuredClone(this.state.categories);
  }

  saveCategory(category: Category): Category {
    const exists = this.state.categories.some((c) => c.id === category.id);
    const cloned = structuredClone(category);
    this.state.categories = exists
      ? this.state.categories.map((c) => (c.id === cloned.id ? cloned : c))
      : [...this.state.categories, cloned];
    this.persist();
    return structuredClone(cloned);
  }

  deleteCategory(id: string): void {
    this.state.categories = this.state.categories.filter((c) => c.id !== id);
    this.persist();
  }

  listOrders(): Order[] {
    return structuredClone(this.state.orders);
  }

  validateCoupon(code: string, subtotal: number): CouponValidationResult {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, message: 'لطفاً کد تخفیف را وارد کنید.', discountAmount: 0 };
    }
    const found = this.state.discounts.find((d) => d.code.toUpperCase() === normalized);
    if (!found) {
      return { valid: false, message: 'کد تخفیف وارد شده معتبر نیست.', discountAmount: 0 };
    }
    if (found.status !== 'active') {
      return { valid: false, message: 'این کد تخفیف در حال حاضر غیرفعال یا منقضی است.', discountAmount: 0 };
    }
    if (found.usedCount >= found.usageLimit) {
      return { valid: false, message: 'سقف استفاده از این کد تخفیف تکمیل شده است.', discountAmount: 0 };
    }
    if (subtotal < found.minOrderAmount) {
      return {
        valid: false,
        message: `حداقل مبلغ سفارش برای این کد ${formatPrice(found.minOrderAmount)} است.`,
        discountAmount: 0,
      };
    }

    const rawDiscount =
      found.type === 'percent' ? Math.round((subtotal * found.value) / 100) : found.value;
    const clamped =
      found.maxDiscountAmount > 0 ? Math.min(rawDiscount, found.maxDiscountAmount) : rawDiscount;

    return {
      valid: true,
      message: `کد تخفیف ${found.code} با موفقیت اعمال شد (${formatPrice(clamped)}).`,
      discountAmount: Math.min(subtotal, clamped),
      coupon: structuredClone(found),
    };
  }

  createOrder(input: CreateOrderInput): Order {
    const cleanCart = sanitizeCartItems(this.state.cart, this.state.products);
    const subtotal = cleanCart.reduce((sum, ci) => {
      const prod = this.state.products.find((p) => p.id === ci.productId);
      return sum + (prod ? prod.price * ci.quantity : 0);
    }, 0);

    const items: OrderItem[] = cleanCart
      .map((ci) => {
        const prod = this.state.products.find((p) => p.id === ci.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          subtitle: `${prod.category}${prod.modelCode ? ` • ${prod.modelCode}` : ''}`,
          price: prod.price,
          quantity: ci.quantity,
          image: prod.image,
        };
      })
      .filter((x): x is OrderItem => x !== null);

    let discountAmount = 0;
    if (input.couponCode) {
      const check = this.validateCoupon(input.couponCode, subtotal);
      if (check.valid) {
        discountAmount = check.discountAmount;
        this.state.discounts = this.state.discounts.map((d) =>
          d.code.toUpperCase() === input.couponCode?.toUpperCase()
            ? { ...d, usedCount: d.usedCount + 1 }
            : d
        );
      }
    }

    const shippingCost =
      input.shippingMethod === 'express' && subtotal < this.state.settings.freeShippingThreshold
        ? this.state.settings.expressShippingCost
        : 0;
    const totalAmount = Math.max(0, subtotal + shippingCost - discountAmount);

    const newOrderId = `${this.state.settings.orderPrefix || 'AV-'}${Math.floor(
      8500 + Math.random() * 1400
    )}`;
    const nowTime = toPersianDigits(
      new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    );

    const activeCustomerId = this.state.userAuth.isAuthenticated
      ? this.state.userAuth.profile.id
      : 1;

    const newOrder: Order = {
      id: newOrderId,
      customerId: activeCustomerId,
      customerName: input.fullName,
      customerPhone: input.phone,
      city: input.city,
      address: input.address,
      postalCode: input.postalCode,
      date: '۱۴۰۴/۱۰/۱۴',
      time: nowTime,
      totalAmount,
      paymentStatus: input.paymentMethod === 'shaparak' ? 'پرداخت شده' : 'در انتظار',
      orderStatus: 'جدید',
      shippingStatus: 'آماده‌سازی',
      shippingMethod:
        input.shippingMethod === 'express'
          ? 'تحویل فوری اختصاصی تهران (VIP)'
          : 'ارسال ویژه بیمه‌شده آوان (AVAN)',
      paymentMethod:
        input.paymentMethod === 'shaparak'
          ? 'درگاه امن شاپرک / کارت بانکی'
          : 'پرداخت در محل',
      items,
      timeline: [
        { title: 'ثبت سفارش در بوتیک آوان', timestamp: `۱۴۰۴/۱۰/۱۴ - ${nowTime}`, tone: 'gold' },
        {
          title:
            input.paymentMethod === 'shaparak'
              ? 'تایید تراکنش شاپرک'
              : 'ثبت درخواست پرداخت در محل',
          timestamp: `۱۴۰۴/۱۰/۱۴ - ${nowTime}`,
          tone: 'primary',
        },
      ],
      adminNote: input.note || 'سفارش آنلاین ثبت شده از بوتیک آوان (AVAN)',
    };

    // Decrease product stock & prepend order
    this.state.products = this.state.products.map((prod) => {
      const ci = cleanCart.find((c) => c.productId === prod.id);
      if (!ci) return prod;
      const nextStock = Math.max(0, prod.stockCount - ci.quantity);
      return {
        ...prod,
        stockCount: nextStock,
        status: nextStock === 0 ? 'ناموجود' : prod.status,
      };
    });

    // Update customer summary in CRM
    const existingCustomer = this.state.customers.find((c) => c.id === activeCustomerId);
    if (existingCustomer) {
      this.state.customers = this.state.customers.map((c) =>
        c.id === activeCustomerId
          ? {
              ...c,
              ordersCount: c.ordersCount + 1,
              totalSpent: c.totalSpent + totalAmount,
              lastOrder: newOrder.date,
              points: c.points + Math.round(totalAmount / 1_000_000),
              orders: [
                {
                  id: newOrder.id,
                  date: newOrder.date,
                  item: items[0]?.name || 'سفارش ساعت لوکس',
                  price: formatPrice(totalAmount, false),
                  state: newOrder.orderStatus,
                },
                ...c.orders,
              ],
            }
          : c
      );
    }

    this.state.orders = [newOrder, ...this.state.orders];
    this.state.cart = [];
    this.persist();
    return structuredClone(newOrder);
  }

  updateOrder(id: string, patch: Partial<Order>): Order | undefined {
    const idx = this.state.orders.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    const updated: Order = { ...this.state.orders[idx], ...structuredClone(patch), id };
    this.state.orders[idx] = updated;
    this.persist();
    return structuredClone(updated);
  }

  listCustomers(): Customer[] {
    return structuredClone(this.state.customers);
  }

  updateCustomer(id: number, patch: Partial<Customer>): Customer | undefined {
    const idx = this.state.customers.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    const updated: Customer = { ...this.state.customers[idx], ...structuredClone(patch), id };
    this.state.customers[idx] = updated;
    this.persist();
    return structuredClone(updated);
  }

  listDiscounts(): DiscountCode[] {
    return structuredClone(this.state.discounts);
  }

  saveDiscount(discount: DiscountCode): DiscountCode {
    const exists = this.state.discounts.some((d) => d.id === discount.id);
    const cloned = structuredClone(discount);
    this.state.discounts = exists
      ? this.state.discounts.map((d) => (d.id === cloned.id ? cloned : d))
      : [cloned, ...this.state.discounts];
    this.persist();
    return structuredClone(cloned);
  }

  deleteDiscount(id: string): void {
    this.state.discounts = this.state.discounts.filter((d) => d.id !== id);
    this.persist();
  }

  getCart(): CartItem[] {
    return structuredClone(this.state.cart);
  }

  setCart(items: CartItem[]): CartItem[] {
    this.state.cart = sanitizeCartItems(items, this.state.products);
    this.persist();
    return structuredClone(this.state.cart);
  }

  getUserAuth(): UserAuthState {
    return structuredClone(this.state.userAuth);
  }

  loginUser(input: LoginUserInput): UserAuthState {
    const idTrim = input.identifier.trim();
    const matchedCustomer = this.state.customers.find(
      (c) =>
        c.email.toLowerCase() === idTrim.toLowerCase() ||
        c.phone === idTrim
    );

    if (matchedCustomer) {
      this.state.userAuth = {
        ...this.state.userAuth,
        isAuthenticated: true,
        profile: {
          ...this.state.userAuth.profile,
          id: matchedCustomer.id,
          name: matchedCustomer.name,
          email: matchedCustomer.email,
          phone: matchedCustomer.phone,
          addresses: matchedCustomer.addresses.length
            ? matchedCustomer.addresses
            : this.state.userAuth.profile.addresses,
          vipTier: matchedCustomer.vip ? 'عضو کلکسیونر طلایی AVAN' : 'عضو بوتیک آوان',
          joinedDate: matchedCustomer.joined,
        },
      };
    } else {
      const looksLikeEmail = idTrim.includes('@');
      this.state.userAuth = {
        ...this.state.userAuth,
        isAuthenticated: true,
        profile: {
          ...this.state.userAuth.profile,
          email: looksLikeEmail ? idTrim : this.state.userAuth.profile.email,
          phone: !looksLikeEmail && idTrim ? idTrim : this.state.userAuth.profile.phone,
        },
      };
    }

    this.persist();
    return structuredClone(this.state.userAuth);
  }

  registerUser(input: RegisterUserInput): UserAuthState {
    const nextCustomerId =
      this.state.customers.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const newCustomer: Customer = {
      id: nextCustomerId,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      ordersCount: 0,
      totalSpent: 0,
      lastOrder: '—',
      status: 'active',
      joined: '۱۴۰۴/۱۰/۱۴',
      points: 100,
      vip: false,
      addresses: [],
      orders: [],
      note: 'ثبت‌نام آنلاین در کلکسیون آوان',
    };

    this.state.customers = [newCustomer, ...this.state.customers];
    this.state.userAuth = {
      isAuthenticated: true,
      profile: {
        id: nextCustomerId,
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        city: 'تهران',
        avatarUrl: INITIAL_USER_PROFILE.avatarUrl,
        addresses: [],
        vipTier: 'عضو جدید کلکسیون AVAN',
        joinedDate: '۱۴۰۴/۱۰/۱۴',
      },
      wishlistIds: this.state.userAuth.wishlistIds,
    };

    this.persist();
    return structuredClone(this.state.userAuth);
  }

  logoutUser(): UserAuthState {
    this.state.userAuth = {
      ...this.state.userAuth,
      isAuthenticated: false,
    };
    this.persist();
    return structuredClone(this.state.userAuth);
  }

  updateUserProfile(patch: Partial<UserProfile>): UserAuthState {
    const updatedProfile: UserProfile = {
      ...this.state.userAuth.profile,
      ...structuredClone(patch),
    };
    this.state.userAuth = {
      ...this.state.userAuth,
      profile: updatedProfile,
    };
    this.state.customers = this.state.customers.map((c) =>
      c.id === updatedProfile.id
        ? {
            ...c,
            name: updatedProfile.name,
            email: updatedProfile.email,
            phone: updatedProfile.phone,
            addresses: updatedProfile.addresses,
          }
        : c
    );
    this.persist();
    return structuredClone(this.state.userAuth);
  }

  addUserAddress(address: string): UserAuthState {
    const trimmed = address.trim();
    if (!trimmed) return structuredClone(this.state.userAuth);
    const nextAddresses = [trimmed, ...this.state.userAuth.profile.addresses];
    return this.updateUserProfile({ addresses: nextAddresses });
  }

  removeUserAddress(index: number): UserAuthState {
    const nextAddresses = this.state.userAuth.profile.addresses.filter((_, i) => i !== index);
    return this.updateUserProfile({ addresses: nextAddresses });
  }

  toggleWishlist(productId: number): UserAuthState {
    const exists = this.state.userAuth.wishlistIds.includes(productId);
    const productExists = this.state.products.some((p) => p.id === productId);
    if (!productExists) return structuredClone(this.state.userAuth);

    this.state.userAuth = {
      ...this.state.userAuth,
      wishlistIds: exists
        ? this.state.userAuth.wishlistIds.filter((id) => id !== productId)
        : [productId, ...this.state.userAuth.wishlistIds],
    };
    this.persist();
    return structuredClone(this.state.userAuth);
  }

  getAdminAuth(): AdminAuthState {
    return structuredClone(this.state.adminAuth);
  }

  loginAdmin(email: string, password: string): { ok: boolean; message: string; state: AdminAuthState } {
    const normalizedEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    if (normalizedEmail === DEMO_ADMIN_EMAIL && cleanPassword === DEMO_ADMIN_PASSWORD) {
      this.state.adminAuth = {
        isAuthenticated: true,
        email: DEMO_ADMIN_EMAIL,
      };
      this.persist();
      return {
        ok: true,
        message: 'ورود به پنل مدیریت دمو آوان با موفقیت انجام شد',
        state: structuredClone(this.state.adminAuth),
      };
    }
    return {
      ok: false,
      message: 'ایمیل یا رمز عبور مدیر دمو نادرست است',
      state: structuredClone(this.state.adminAuth),
    };
  }

  logoutAdmin(): AdminAuthState {
    this.state.adminAuth = { isAuthenticated: false, email: '' };
    this.persist();
    return structuredClone(this.state.adminAuth);
  }

  resetAll(): StoreSnapshot {
    this.state = createSeedSnapshot();
    this.persist();
    return structuredClone(this.state);
  }
}

export const contentRepository: ContentRepository = new LocalStorageContentRepository();
