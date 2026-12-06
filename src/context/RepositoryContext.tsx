import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdminAuthState,
  CartItem,
  Category,
  Customer,
  DiscountCode,
  Order,
  PageContentMap,
  PageSlug,
  Product,
  SiteContent,
  StoreSettings,
  StoreSnapshot,
  UserAuthState,
  UserProfile,
} from '../content/types';
import {
  contentRepository,
  CouponValidationResult,
  CreateOrderInput,
  LoginUserInput,
  RegisterUserInput,
} from '../data/ContentRepository';
import { toPersianDigits } from '../utils/persian';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface RepositoryContextValue {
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
  cartCount: number;
  cartSubtotal: number;
  toast: ToastState | null;
  showToast: (message: string, type?: ToastState['type']) => void;
  updatePage: <K extends PageSlug>(slug: K, data: Partial<PageContentMap[K]>) => void;
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  addToCart: (productId: number, quantity?: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  validateCoupon: (code: string, subtotal: number) => CouponValidationResult;
  placeOrder: (input: CreateOrderInput) => Order;
  saveProduct: (productData: Omit<Product, 'id'> & { id?: number }) => Product;
  deleteProduct: (productId: number) => void;
  bulkDeleteProducts: (productIds: number[]) => void;
  bulkUpdateProductStatus: (productIds: number[], status: Product['status']) => void;
  adjustProductStock: (productId: number, delta: number) => void;
  saveCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryActive: (id: string) => void;
  updateOrderStatus: (orderId: string, status: Order['orderStatus']) => void;
  updateOrderNote: (orderId: string, note: string) => void;
  toggleCustomerStatus: (customerId: number) => void;
  updateCustomerNote: (customerId: number, note: string) => void;
  saveDiscount: (discount: DiscountCode) => void;
  deleteDiscount: (id: string) => void;
  loginUser: (input: LoginUserInput) => void;
  registerUser: (input: RegisterUserInput) => void;
  logoutUser: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  addUserAddress: (address: string) => void;
  removeUserAddress: (index: number) => void;
  toggleWishlist: (productId: number) => void;
  loginAdmin: (email: string, password: string) => boolean;
  logoutAdmin: () => void;
  resetAllData: () => void;
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null);

export function RepositoryProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(() => contentRepository.getSnapshot());
  const [toast, setToast] = useState<ToastState | null>(null);

  const syncFromRepo = useCallback(() => {
    setSnapshot(contentRepository.getSnapshot());
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastState['type'] = 'success') => {
      const id = Date.now();
      setToast({ id, message, type });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3200);
    },
    []
  );

  // Sync live document title & SEO metadata when settings change in Admin
  useEffect(() => {
    if (snapshot.settings.seoTitle) {
      document.title = snapshot.settings.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && snapshot.settings.seoDescription) {
      metaDesc.setAttribute('content', snapshot.settings.seoDescription);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && snapshot.settings.ogTitle) {
      ogTitle.setAttribute('content', snapshot.settings.ogTitle);
    }
  }, [snapshot.settings]);

  const updatePage = useCallback(
    <K extends PageSlug>(slug: K, data: Partial<PageContentMap[K]>) => {
      contentRepository.updatePage(slug, data);
      syncFromRepo();
    },
    [syncFromRepo]
  );

  const updateSiteContent = useCallback(
    (patch: Partial<SiteContent>) => {
      contentRepository.updateSiteContent(patch);
      syncFromRepo();
      showToast('محتوای ویترین سایت با موفقیت منتشر شد');
    },
    [syncFromRepo, showToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<StoreSettings>) => {
      contentRepository.updateSettings(patch);
      syncFromRepo();
      showToast('تنظیمات فروشگاه و سئو ذخیره شد');
    },
    [syncFromRepo, showToast]
  );

  const addToCart = useCallback(
    (productId: number, quantity = 1) => {
      const prod = contentRepository.getProduct(productId);
      if (!prod || prod.stockCount <= 0 || prod.status !== 'فعال') {
        showToast('متاسفانه این ساعت در حال حاضر قابل افزودن به سبد نیست', 'error');
        return;
      }
      const cleanQty = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
      const current = contentRepository.getCart();
      const existing = current.find((item) => item.productId === productId);
      const currentQty = existing?.quantity ?? 0;

      if (currentQty >= prod.stockCount) {
        showToast(
          `حداکثر موجودی انبار برای «${prod.name}» (${toPersianDigits(prod.stockCount)} عدد) در سبد خرید شما قرار دارد`,
          'info'
        );
        return;
      }

      const nextQty = Math.min(prod.stockCount, currentQty + cleanQty);
      const nextCart = existing
        ? current.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          )
        : [...current, { productId, quantity: nextQty }];

      contentRepository.setCart(nextCart);
      syncFromRepo();
      showToast(`«${prod.name}» به سبد خرید اضافه شد`);
    },
    [syncFromRepo, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: number, quantity: number) => {
      const prod = contentRepository.getProduct(productId);
      const current = contentRepository.getCart();
      if (!prod || !Number.isFinite(quantity) || quantity <= 0) {
        const next = current.filter((item) => item.productId !== productId);
        contentRepository.setCart(next);
        syncFromRepo();
        return;
      }
      const cleanQty = Math.min(prod.stockCount, Math.max(1, Math.floor(quantity)));
      if (Math.floor(quantity) > prod.stockCount) {
        showToast(
          `حداکثر موجودی قابل سفارش ${toPersianDigits(prod.stockCount)} عدد است`,
          'info'
        );
      }
      const next = current.map((item) =>
        item.productId === productId ? { ...item, quantity: cleanQty } : item
      );
      contentRepository.setCart(next);
      syncFromRepo();
    },
    [syncFromRepo, showToast]
  );

  const removeFromCart = useCallback(
    (productId: number) => {
      const next = contentRepository.getCart().filter((item) => item.productId !== productId);
      contentRepository.setCart(next);
      syncFromRepo();
      showToast('محصول از سبد خرید حذف شد', 'info');
    },
    [syncFromRepo, showToast]
  );

  const clearCart = useCallback(() => {
    contentRepository.setCart([]);
    syncFromRepo();
    showToast('سبد خرید خالی شد', 'info');
  }, [syncFromRepo, showToast]);

  const validateCoupon = useCallback((code: string, subtotal: number) => {
    return contentRepository.validateCoupon(code, subtotal);
  }, []);

  const placeOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const order = contentRepository.createOrder(input);
      syncFromRepo();
      showToast(`سفارش ${order.id} با موفقیت ثبت شد`);
      return order;
    },
    [syncFromRepo, showToast]
  );

  const saveProduct = useCallback(
    (productData: Omit<Product, 'id'> & { id?: number }): Product => {
      let saved: Product;
      if (productData.id) {
        const updated = contentRepository.updateProduct(productData.id, productData);
        saved = updated ?? contentRepository.createProduct(productData);
        showToast('اطلاعات محصول با موفقیت به‌روزرسانی شد');
      } else {
        const { id: _ignored, ...rest } = productData;
        saved = contentRepository.createProduct(rest);
        showToast('محصول جدید با موفقیت ثبت و منتشر شد');
      }
      syncFromRepo();
      return saved;
    },
    [syncFromRepo, showToast]
  );

  const deleteProduct = useCallback(
    (productId: number) => {
      contentRepository.deleteProduct(productId);
      syncFromRepo();
      showToast('محصول با موفقیت حذف شد', 'info');
    },
    [syncFromRepo, showToast]
  );

  const bulkDeleteProducts = useCallback(
    (productIds: number[]) => {
      productIds.forEach((id) => contentRepository.deleteProduct(id));
      syncFromRepo();
      showToast(`${toPersianDigits(productIds.length)} محصول حذف شد`, 'info');
    },
    [syncFromRepo, showToast]
  );

  const bulkUpdateProductStatus = useCallback(
    (productIds: number[], status: Product['status']) => {
      productIds.forEach((id) => contentRepository.updateProduct(id, { status }));
      syncFromRepo();
      showToast(`وضعیت ${toPersianDigits(productIds.length)} محصول به «${status}» تغییر یافت`);
    },
    [syncFromRepo, showToast]
  );

  const adjustProductStock = useCallback(
    (productId: number, delta: number) => {
      const prod = contentRepository.getProduct(productId);
      if (!prod) return;
      const nextStock = Math.max(0, prod.stockCount + delta);
      contentRepository.updateProduct(productId, {
        stockCount: nextStock,
        status: nextStock > 0 && prod.status === 'ناموجود' ? 'فعال' : prod.status,
      });
      syncFromRepo();
      showToast('موجودی انبار با موفقیت شارژ شد');
    },
    [syncFromRepo, showToast]
  );

  const saveCategory = useCallback(
    (cat: Category) => {
      contentRepository.saveCategory(cat);
      syncFromRepo();
      showToast(`دسته‌بندی «${cat.name}» ذخیره شد`);
    },
    [syncFromRepo, showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      contentRepository.deleteCategory(id);
      syncFromRepo();
      showToast('دسته‌بندی حذف شد', 'info');
    },
    [syncFromRepo, showToast]
  );

  const toggleCategoryActive = useCallback(
    (id: string) => {
      const existing = contentRepository.listCategories().find((c) => c.id === id);
      if (!existing) return;
      contentRepository.saveCategory({ ...existing, active: !existing.active });
      syncFromRepo();
    },
    [syncFromRepo]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: Order['orderStatus']) => {
      const ord = contentRepository.listOrders().find((o) => o.id === orderId);
      if (!ord) return;
      const shippingStatus: Order['shippingStatus'] =
        status === 'ارسال شده'
          ? 'ارسال شده'
          : status === 'تحویل شده'
          ? 'تحویل مشتری'
          : status === 'لغو شده'
          ? 'لغو ارسال'
          : 'آماده‌سازی';
      contentRepository.updateOrder(orderId, {
        orderStatus: status,
        shippingStatus,
        timeline: [
          ...ord.timeline,
          {
            title: `تغییر وضعیت به «${status}»`,
            timestamp: '۱۴۰۴/۱۰/۱۴ - هم‌اکنون',
            tone: 'primary',
          },
        ],
      });
      syncFromRepo();
      showToast(`وضعیت سفارش ${orderId} به «${status}» تغییر یافت`);
    },
    [syncFromRepo, showToast]
  );

  const updateOrderNote = useCallback(
    (orderId: string, note: string) => {
      contentRepository.updateOrder(orderId, { adminNote: note });
      syncFromRepo();
      showToast('یادداشت داخلی سفارش ذخیره شد');
    },
    [syncFromRepo, showToast]
  );

  const toggleCustomerStatus = useCallback(
    (customerId: number) => {
      const cust = contentRepository.listCustomers().find((c) => c.id === customerId);
      if (!cust) return;
      contentRepository.updateCustomer(customerId, {
        status: cust.status === 'active' ? 'blocked' : 'active',
      });
      syncFromRepo();
      showToast('وضعیت حساب مشتری به‌روزرسانی شد');
    },
    [syncFromRepo, showToast]
  );

  const updateCustomerNote = useCallback(
    (customerId: number, note: string) => {
      contentRepository.updateCustomer(customerId, { note });
      syncFromRepo();
      showToast('یادداشت مشتری ذخیره شد');
    },
    [syncFromRepo, showToast]
  );

  const saveDiscount = useCallback(
    (discount: DiscountCode) => {
      contentRepository.saveDiscount(discount);
      syncFromRepo();
      showToast(`کد تخفیف ${discount.code} ذخیره شد`);
    },
    [syncFromRepo, showToast]
  );

  const deleteDiscount = useCallback(
    (id: string) => {
      contentRepository.deleteDiscount(id);
      syncFromRepo();
      showToast('کد تخفیف حذف شد', 'info');
    },
    [syncFromRepo, showToast]
  );

  const loginUser = useCallback(
    (input: LoginUserInput) => {
      const auth = contentRepository.loginUser(input);
      syncFromRepo();
      showToast(`خوش آمدید ${auth.profile.name}`);
    },
    [syncFromRepo, showToast]
  );

  const registerUser = useCallback(
    (input: RegisterUserInput) => {
      const auth = contentRepository.registerUser(input);
      syncFromRepo();
      showToast(`حساب کاربری ${auth.profile.name} در بوتیک آوان ایجاد شد`);
    },
    [syncFromRepo, showToast]
  );

  const logoutUser = useCallback(() => {
    contentRepository.logoutUser();
    syncFromRepo();
    showToast('از حساب کاربری خود خارج شدید', 'info');
  }, [syncFromRepo, showToast]);

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      contentRepository.updateUserProfile(patch);
      syncFromRepo();
      showToast('اطلاعات پروفایل کاربری با موفقیت ذخیره شد');
    },
    [syncFromRepo, showToast]
  );

  const addUserAddress = useCallback(
    (address: string) => {
      contentRepository.addUserAddress(address);
      syncFromRepo();
      showToast('نشانی جدید به پروفایل اضافه شد');
    },
    [syncFromRepo, showToast]
  );

  const removeUserAddress = useCallback(
    (index: number) => {
      contentRepository.removeUserAddress(index);
      syncFromRepo();
      showToast('نشانی حذف شد', 'info');
    },
    [syncFromRepo, showToast]
  );

  const toggleWishlist = useCallback(
    (productId: number) => {
      const before = contentRepository.getUserAuth().wishlistIds.includes(productId);
      contentRepository.toggleWishlist(productId);
      syncFromRepo();
      showToast(
        before ? 'از لیست علاقه‌مندی‌ها حذف شد' : 'به لیست علاقه‌مندی‌ها اضافه شد',
        before ? 'info' : 'success'
      );
    },
    [syncFromRepo, showToast]
  );

  const loginAdmin = useCallback(
    (email: string, password: string): boolean => {
      const res = contentRepository.loginAdmin(email, password);
      syncFromRepo();
      showToast(res.message, res.ok ? 'success' : 'error');
      return res.ok;
    },
    [syncFromRepo, showToast]
  );

  const logoutAdmin = useCallback(() => {
    contentRepository.logoutAdmin();
    syncFromRepo();
    showToast('از پنل مدیریت آوان خارج شدید', 'info');
  }, [syncFromRepo, showToast]);

  const resetAllData = useCallback(() => {
    contentRepository.resetAll();
    syncFromRepo();
    showToast('تمام داده‌های فروشگاه به حالت پیش‌فرض بازنشانی شد', 'info');
  }, [syncFromRepo, showToast]);

  const cartCount = snapshot.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = snapshot.cart.reduce((sum, item) => {
    const p = snapshot.products.find((pr) => pr.id === item.productId);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  return (
    <RepositoryContext.Provider
      value={{
        pages: snapshot.pages,
        siteContent: snapshot.siteContent,
        settings: snapshot.settings,
        categories: snapshot.categories,
        products: snapshot.products,
        cart: snapshot.cart,
        orders: snapshot.orders,
        customers: snapshot.customers,
        discounts: snapshot.discounts,
        userAuth: snapshot.userAuth,
        adminAuth: snapshot.adminAuth,
        cartCount,
        cartSubtotal,
        toast,
        showToast,
        updatePage,
        updateSiteContent,
        updateSettings,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        validateCoupon,
        placeOrder,
        saveProduct,
        deleteProduct,
        bulkDeleteProducts,
        bulkUpdateProductStatus,
        adjustProductStock,
        saveCategory,
        deleteCategory,
        toggleCategoryActive,
        updateOrderStatus,
        updateOrderNote,
        toggleCustomerStatus,
        updateCustomerNote,
        saveDiscount,
        deleteDiscount,
        loginUser,
        registerUser,
        logoutUser,
        updateUserProfile,
        addUserAddress,
        removeUserAddress,
        toggleWishlist,
        loginAdmin,
        logoutAdmin,
        resetAllData,
      }}
    >
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepository(): RepositoryContextValue {
  const ctx = useContext(RepositoryContext);
  if (!ctx) {
    throw new Error('useRepository must be used within RepositoryProvider');
  }
  return ctx;
}
