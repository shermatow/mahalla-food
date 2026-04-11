import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import logo from './assets/mahalla-logo.jpg';
import { catalogApi } from './api/catalogApi';
import LoadingPage from './components/Loading';

const Admin = lazy(() => import('./components/Admin'));

const translations = {
  uz: {
    appName: 'Mahalla Food',
    appSubtitle: 'by SH&M',
    delivery: 'Yetkazib berish',
    addressLabel: 'Yetkazib berish manzili',
    pickup: 'Olib ketish',
    menu: 'Menyu',
    cart: 'Korzina',
    profile: 'Profil',
    order: 'Buyurtma',
    placeOrder: 'Buyurtmani tasdiqlash',
    emptyCart: 'Korzinangiz bo‘sh',
    fillCart: 'Mahsulot qo‘shib, savatni to‘ldiring.',
    checkout: 'Buyurtmani yakunlash',
    total: 'Jami',
    itemsCount: 'Mahsulotlar soni',
    registration: 'Ro‘yxatdan o‘tish',
    loginPrompt: 'Bu kerak, buyurtma berish va kuzatish uchun.',
    start: 'Boshlash',
    contact: 'Bog‘lanish',
    name: 'Ism',
    nameLabel: 'Ismingiz',
    orderTitle: 'Buyurtmani rasmiylashtirish',
    phone: 'Telefon',
    phoneLabel: 'Telefon raqamingiz',
    address: 'Manzil',
    selectLanguage: 'Tilni tanlang',
    uzbek: "O'zbek tili",
    russian: 'Rus tili',
    choose: 'Tanlash',
    save: 'Saqlash',
    logout: 'Chiqish',
    profileLabel: 'Profil',
    branches: 'Filiallar',
    about: 'Kompaniya haqida',
    languageButton: 'Til',
    back: 'Orqaga',
    orderCompleted: 'Buyurtmangiz qabul qilindi.',
    contactInfo: 'Biz bilan bog‘lanish: +998 94 291 12 20',
    deliveryTypeLabel: 'Yetkazib berish turi',
    pickupOption: 'Olib ketish',
    search: 'Qidiruv',
    noResults: 'Qidiruv bo‘yicha natija topilmadi',
    noResultsHelp: 'Qidiruv uchun boshqa so‘z kiriting yoki tabni almashtiring.',
    catalogUnavailable: 'Menyu hozircha yuklanmadi',
    catalogUnavailableHelp: 'Internetni tekshirib, birozdan keyin qayta urinib ko‘ring.',
    catalogEmpty: 'Menyu hali to‘ldirilmagan',
    catalogEmptyHelp: 'Mahsulotlar qo‘shilgach shu yerda ko‘rinadi.',
    cartHint: 'Mahsulotlarni tekshirib, keyin buyurtmani yakunlang.',
    clearCart: 'Tozalash',
    subtotal: 'Oraliq jami',
    startCheckout: 'Davom etish',
    itemLabel: 'ta mahsulot',
    adminLoginTitle: 'Admin kirish',
    adminLoginHelp: 'Admin panelga kirish uchun login va parolni kiriting.',
    login: 'Login',
    password: 'Parol',
    signIn: 'Kirish',
    adminError: 'Login yoki parol noto‘g‘ri.',
    namePlaceholder: 'Ali',
    phonePlaceholder: '+998 90 123 45 67',
    addressPlaceholder: 'Toshkent shahri, Yunusobod tumani...',
    itemCountSuffix: 'ta',
    orderSuccessTitle: 'Buyurtmangiz qabul qilindi',
    orderSuccessText: 'Buyurtmangiz tez orada yetkazib beriladi. Rahmat!',
  },
  ru: {
    appName: 'Mahalla Food',
    appSubtitle: 'by SH&M',
    delivery: 'Доставка',
    addressLabel: 'Адрес доставки',
    pickup: 'Самовывоз',
    menu: 'Меню',
    cart: 'Корзина',
    profile: 'Профиль',
    order: 'Заказ',
    placeOrder: 'Оформить заказ',
    emptyCart: 'Ваша корзина пуста',
    fillCart: 'Добавьте блюда в корзину, чтобы оформить заказ.',
    checkout: 'Оформить заказ',
    total: 'Итого',
    itemsCount: 'Количество товаров',
    registration: 'Регистрация',
    loginPrompt: 'Это нужно, чтобы оформлять и отслеживать заказы.',
    start: 'Начать',
    contact: 'Связаться',
    name: 'Имя',
    nameLabel: 'Ваше имя',
    orderTitle: 'Оформление',
    phone: 'Телефон',
    phoneLabel: 'Номер телефона',
    address: 'Адрес',
    selectLanguage: 'Выберите язык',
    uzbek: 'Узбекский',
    russian: 'Русский',
    choose: 'Выбрать',
    save: 'Сохранить',
    logout: 'Выйти',
    profileLabel: 'Профиль',
    branches: 'Наши филиалы',
    about: 'О компании',
    languageButton: 'Язык',
    back: 'Назад',
    orderCompleted: 'Ваш заказ принят.',
    contactInfo: 'Связаться с нами: +998 94 291 12 20',
    deliveryTypeLabel: 'Способ получения',
    pickupOption: 'Самовывоз',
    search: 'Поиск',
    noResults: 'Поиск не дал результатов',
    noResultsHelp: 'Введите другой запрос или смените категорию.',
    catalogUnavailable: 'Меню пока не загрузилось',
    catalogUnavailableHelp: 'Проверьте интернет и попробуйте снова чуть позже.',
    catalogEmpty: 'Меню пока не заполнено',
    catalogEmptyHelp: 'Товары появятся здесь после добавления.',
    cartHint: 'Проверьте товары и затем переходите к оформлению заказа.',
    clearCart: 'Очистить',
    subtotal: 'Подытог',
    startCheckout: 'Продолжить',
    itemLabel: 'товаров',
    adminLoginTitle: 'Вход администратора',
    adminLoginHelp: 'Введите логин и пароль для входа в админ-панель.',
    login: 'Логин',
    password: 'Пароль',
    signIn: 'Войти',
    adminError: 'Неверный логин или пароль.',
    namePlaceholder: 'Али',
    phonePlaceholder: '+998 90 123 45 67',
    addressPlaceholder: 'Ташкент, Юнусабадский район...',
    itemCountSuffix: 'шт.',
    orderSuccessTitle: 'Ваш заказ принят',
    orderSuccessText: 'Ваш заказ скоро будет доставлен. Спасибо!',
  },
};

const STORAGE_KEY = 'lotosMiniAppUser';
const STORAGE_ADMIN = 'lotosAdminLoggedIn';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '@sh&m@';
const CONTACT_PHONE = '+998942911220';

export default function App() {
  const cachedCatalog = catalogApi.getCachedCatalog();
  const initialCategories = cachedCatalog?.categories?.length ? cachedCatalog.categories : [];
  const initialProducts = cachedCatalog?.products?.length ? cachedCatalog.products : [];
  const [activeView, setActiveView] = useState('menu');
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [activeTab, setActiveTab] = useState(initialCategories[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [cart, setCart] = useState({});
  const [language, setLanguage] = useState('uz');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
  const [userData, setUserData] = useState({ name: '', phone: '', address: '', deliveryType: 'delivery', isLoggedIn: false });
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [adminLogin, setAdminLogin] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [catalogError, setCatalogError] = useState(null);
  const [isCatalogLoading, setIsCatalogLoading] = useState(initialProducts.length === 0);
  const t = translations[language];

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.isLoggedIn) {
          setUserData((prev) => ({ ...prev, ...parsed }));
          if (parsed.language) setLanguage(parsed.language);
        }
      }
    } catch (error) {
      console.warn('Could not load saved user data', error);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (initialProducts.length === 0) {
      setIsCatalogLoading(true);
    }

    catalogApi.getCatalog({ forceRefresh: true })
      .then((catalog) => {
        if (!isMounted) {
          return;
        }

        const nextCategories = Array.isArray(catalog?.categories) ? catalog.categories : [];
        const nextProducts = Array.isArray(catalog?.products) ? catalog.products : [];

        setCatalogError(null);
        setCategories(nextCategories);
        setProducts(nextProducts);
        setActiveTab((currentTab) => (
          nextCategories.some((category) => category.id === currentTab)
            ? currentTab
            : (nextCategories[0]?.id || '')
        ));
      })
      .catch((error) => {
        if (!isMounted) {
          return;
        }

        console.warn('Could not load categories/products from API', error);
        setCatalogError(error);
      })
      .finally(() => {
        if (isMounted) {
          setIsCatalogLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (userData.isLoggedIn) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...userData, language }));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.warn('Could not save user data', error);
    }
  }, [userData, language]);

  useEffect(() => {
    const savedAdmin = localStorage.getItem(STORAGE_ADMIN);
    if (savedAdmin === 'true') {
      setAdminLoggedIn(true);
    }
  }, []);

  const handleAdminLogin = () => {
    if (adminLogin === ADMIN_USERNAME && adminPassword === ADMIN_PASSWORD) {
      localStorage.setItem(STORAGE_ADMIN, 'true');
      setAdminLoggedIn(true);
      setAdminError('');
    } else {
      setAdminError(t.adminError);
    }
  };

  const totalAmount = useMemo(() => {
    return Object.keys(cart).reduce((sum, id) => {
      const product = products.find((item) => item.id === parseInt(id, 10));
      return sum + (product ? product.price * cart[id] : 0);
    }, 0);
  }, [cart, products]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((item) => item.id === parseInt(id, 10));
        return product ? { ...product, qty } : null;
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartQuantity = useMemo(() => cartItems.reduce((sum, item) => sum + item.qty, 0), [cartItems]);

  const deliveryTypeLabel = userData.deliveryType === 'pickup' ? t.pickup : t.delivery;

  const addToCart = (id) => setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const removeFromCart = (id) => setCart((prev) => {
    const next = { ...prev };
    if (!next[id]) return next;
    if (next[id] === 1) delete next[id]; else next[id] -= 1;
    return next;
  });
  const deleteFromCart = (id) => setCart((prev) => {
    const next = { ...prev };
    delete next[id];
    return next;
  });
  const clearCart = () => setCart({});

  const isFormValid = userData.name && userData.phone.length >= 9 && userData.address;

  const handleOrder = async () => {
    const finalOrder = {
      customer: {
        ...userData,
        deliveryType: deliveryTypeLabel,
      },
      items: cartItems.map((item) => ({ product: item.name[language], qty: item.qty, price: item.price })),
      total: totalAmount,
      timestamp: new Date().toISOString(),
    };

    try {
      await catalogApi.createOrder(finalOrder);
      setShowOrderConfirmation(true);
      setCart({});
      setCheckoutMode(false);
    } catch (error) {
      console.error('Buyurtmani serverga yuborishda xatolik:', error);
    }
  };

  const handleCompleteRegistration = () => {
    if (!isFormValid) return;
    setUserData((prev) => ({ ...prev, isLoggedIn: true }));
    setShowAuthForm(false);
    setActiveView('profile');
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((item) => {
      if (query) {
        return item.name[language].toLowerCase().includes(query);
      }

      return !activeTab || item.cat === activeTab;
    });
  }, [activeTab, searchTerm, language, products]);

  const shouldShowInitialLoader = isCatalogLoading && initialProducts.length === 0;

  const adminRouteElement = adminLoggedIn ? (
    <Suspense fallback={(
      <div className="min-h-screen bg-[#f4f5fb] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-xl text-center text-gray-500">
          Admin panel yuklanmoqda...
        </div>
      </div>
    )}>
      <Admin />
    </Suspense>
  ) : (
      <div className="min-h-screen bg-[#f4f5fb] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-xl">
          <h1 className="text-2xl font-bold mb-4 text-center">{t.adminLoginTitle}</h1>
          <p className="text-sm text-gray-500 mb-6 text-center">{t.adminLoginHelp}</p>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">{t.login}</label>
              <input
                value={adminLogin}
                onChange={(e) => setAdminLogin(e.target.value)}
                className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">{t.password}</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                placeholder="@sh&m@"
              />
            </div>
            {adminError && <p className="text-sm text-red-600">{adminError}</p>}
            <button
              onClick={handleAdminLogin}
              className="w-full py-4 rounded-3xl bg-blue-600 text-white font-semibold"
            >
              {t.signIn}
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <Routes>
      <Route path="/admin" element={adminRouteElement} />
      <Route path="/" element={
        shouldShowInitialLoader ? <LoadingPage /> : (
        <div className="max-w-md mx-auto min-h-screen bg-[#f4f5fb] pb-28 text-gray-900 font-sans">
          <header className="bg-white p-4 sticky top-0 z-40 border-b border-gray-200 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-[1.5rem] overflow-hidden bg-gray-100 shadow-sm">
                  <img
                    src={logo}
                    alt="Mahalla Food logotipi"
                    className="w-full h-full object-cover"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400">{t.appName}</p>
                  <p className="font-semibold text-base">{t.appSubtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setShowLanguageModal(true)} className="w-11 h-11 rounded-[1.5rem] bg-gray-100 text-gray-600 flex items-center justify-center transition hover:bg-gray-200">
                  🌐
                </button>
                <button type="button" onClick={() => setShowSearchInput((prev) => !prev)} className="w-11 h-11 rounded-[1.5rem] bg-gray-100 text-gray-600 flex items-center justify-center transition hover:bg-gray-200">
                  🔍
                </button>
              </div>
            </div>
          </header>

          <main className="px-4 py-4">
            {checkoutMode ? (
              <div className="space-y-4">
                <button onClick={() => setCheckoutMode(false)} className="text-blue-600 font-semibold">← {t.back}</button>
                <h1 className="text-2xl font-bold">{t.orderTitle}</h1>
                <div className="bg-white shadow-sm rounded-3xl p-4 space-y-4">
                  <div>
                    <label className="text-xs text-gray-400 uppercase">{t.nameLabel}</label>
                    <input
                      type="text"
                      value={userData.name}
                      onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder={t.namePlaceholder}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase">{t.phoneLabel}</label>
                    <input
                      type="tel"
                      value={userData.phone}
                      onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder={t.phonePlaceholder}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase">{t.addressLabel}</label>
                    <textarea
                      value={userData.address}
                      onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder={t.addressPlaceholder}
                      rows={3}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm p-4 space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{t.itemsCount}</span>
                    <span>{cartItems.length} {t.itemCountSuffix}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t.total}</span>
                    <span>{totalAmount.toLocaleString()} сум</span>
                  </div>
                </div>

                <button
                  disabled={!isFormValid || cartItems.length === 0}
                  onClick={handleOrder}
                  className={`w-full py-4 rounded-3xl text-white font-semibold transition ${isFormValid && cartItems.length > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'}`}
                >
                  {t.placeOrder}
                </button>
              </div>
            ) : activeView === 'menu' ? (
              <>
                {showSearchInput && (
                  <div className="mb-4 rounded-[2rem] bg-white p-3 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`${t.search}...`}
                      className="w-full border border-gray-200 rounded-[1.4rem] px-4 py-3 outline-none bg-gray-50 text-gray-700"
                    />
                  </div>
                )}
                {isCatalogLoading ? (
                  <div className="space-y-4">
                    <div className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                      <div className="h-11 rounded-full bg-gray-100 animate-pulse" />
                    </div>
                    {[0, 1].map((index) => (
                      <div key={index} className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                        <div className="flex gap-3">
                          <div className="h-24 w-24 rounded-[1.5rem] bg-gray-100 animate-pulse flex-shrink-0" />
                          <div className="flex-1 space-y-3">
                            <div className="h-5 w-3/4 rounded-full bg-gray-100 animate-pulse" />
                            <div className="h-7 w-1/2 rounded-full bg-gray-100 animate-pulse" />
                            <div className="h-10 w-32 rounded-full bg-gray-100 animate-pulse" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    {categories.length > 0 && (
                      <div className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                          {categories.map((category) => (
                            <button
                              key={category.id}
                              onClick={() => setActiveTab(category.id)}
                              className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition ${activeTab === category.id ? 'bg-gradient-to-b from-blue-500 to-blue-600 text-white shadow-[0_10px_20px_rgba(37,99,235,0.22)]' : 'border border-gray-200 bg-gray-50 text-gray-600 hover:bg-white'}`}
                            >
                              {category.label[language]}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 space-y-4">
                      {products.length === 0 ? (
                        <div className="bg-white rounded-[2rem] p-6 shadow-[0_12px_24px_rgba(15,23,42,0.06)] text-center">
                          <p className="text-lg font-semibold">{catalogError ? t.catalogUnavailable : t.catalogEmpty}</p>
                          <p className="text-gray-500 mt-2">{catalogError ? t.catalogUnavailableHelp : t.catalogEmptyHelp}</p>
                        </div>
                      ) : filteredProducts.length === 0 ? (
                        <div className="bg-white rounded-[2rem] p-6 shadow-[0_12px_24px_rgba(15,23,42,0.06)] text-center">
                          <p className="text-lg font-semibold">{t.noResults}</p>
                          <p className="text-gray-500 mt-2">{t.noResultsHelp}</p>
                        </div>
                      ) : (
                        filteredProducts.map((product) => (
                          <div key={product.id} className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5">
                            <div className="flex gap-3">
                              <img
                                src={product.img}
                                alt={product.name[language]}
                                className="h-24 w-24 rounded-[1.5rem] object-cover flex-shrink-0"
                                loading="lazy"
                                decoding="async"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <h3 className="font-semibold text-[15px] leading-5 text-gray-900">{product.name[language]}</h3>
                                    <p className="mt-2 text-xl font-black text-blue-600">{product.price.toLocaleString()} сум</p>
                                  </div>
                                  <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                    {cart[product.id] || 0}
                                  </div>
                                </div>
                                <div className="mt-4 flex items-center justify-between gap-3">
                                  <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)]">
                                    <button
                                      type="button"
                                      onClick={() => removeFromCart(product.id)}
                                      className="w-8 h-8 rounded-full bg-white text-base text-gray-600 flex items-center justify-center shadow-sm transition hover:bg-gray-100"
                                    >
                                      −
                                    </button>
                                    <span className="min-w-[34px] px-2 text-center font-semibold text-sm text-gray-800">{cart[product.id] || 0}</span>
                                    <button
                                      type="button"
                                      onClick={() => addToCart(product.id)}
                                      className="w-8 h-8 rounded-full bg-gradient-to-b from-blue-500 to-blue-600 text-white text-base flex items-center justify-center shadow-[0_8px_16px_rgba(37,99,235,0.25)] transition hover:from-blue-600 hover:to-blue-700"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </>
            ) : activeView === 'cart' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">{t.cart}</h1>
                    <p className="text-sm text-gray-500">{cartQuantity} {t.itemLabel}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {cartItems.length > 0 && (
                      <button
                        type="button"
                        onClick={clearCart}
                        className="text-sm font-semibold text-red-500"
                      >
                        {t.clearCart}
                      </button>
                    )}
                    <button onClick={() => setActiveView('menu')} className="text-blue-600 font-semibold">{t.menu}</button>
                  </div>
                </div>

                {cartItems.length === 0 ? (
                  <div className="bg-white rounded-[2rem] p-6 shadow-[0_12px_24px_rgba(15,23,42,0.06)] text-center">
                    <p className="text-xl font-semibold mb-3">{t.emptyCart}</p>
                    <p className="text-gray-500 mb-6">{t.fillCart}</p>
                    <button onClick={() => setActiveView('menu')} className="bg-blue-600 text-white px-6 py-3 rounded-[1.5rem] font-semibold">{t.menu}</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.id} className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                        <div className="flex gap-3">
                          <img
                            src={item.img}
                            alt={item.name[language]}
                            className="w-24 h-24 rounded-[1.5rem] object-cover flex-shrink-0"
                            loading="lazy"
                            decoding="async"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-semibold text-[15px] leading-5">{item.name[language]}</h3>
                                <p className="text-sm text-gray-500 mt-1">{item.price.toLocaleString()} сум</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteFromCart(item.id)}
                                className="w-8 h-8 rounded-full bg-red-50 text-red-400 text-sm leading-none flex items-center justify-center transition hover:bg-red-100 hover:text-red-500"
                                aria-label="Remove item"
                              >
                                ×
                              </button>
                            </div>
                            <div className="mt-4 flex items-center justify-between gap-3">
                              <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)]">
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.id)}
                                  className="w-8 h-8 rounded-full bg-white text-base text-gray-600 flex items-center justify-center shadow-sm transition hover:bg-gray-100"
                                >
                                  −
                                </button>
                                <span className="min-w-[34px] px-2 text-center font-semibold text-sm text-gray-800">{item.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => addToCart(item.id)}
                                  className="w-8 h-8 rounded-full bg-gradient-to-b from-blue-500 to-blue-600 text-white text-base flex items-center justify-center shadow-[0_8px_16px_rgba(37,99,235,0.25)] transition hover:from-blue-600 hover:to-blue-700"
                                >
                                  +
                                </button>
                              </div>
                              <div className="text-right">
                                <p className="text-xs uppercase tracking-[0.16em] text-gray-400">{t.subtotal}</p>
                                <p className="mt-1 text-lg font-black text-gray-900">{(item.qty * item.price).toLocaleString()} сум</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="sticky bottom-24 z-10 pt-2">
                      <div className="rounded-[2rem] bg-blue-600 text-white px-5 py-4 shadow-[0_18px_45px_rgba(37,99,235,0.35)] flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-blue-100">{t.total}</p>
                          <p className="mt-1 text-xl font-black">{totalAmount.toLocaleString()} сум</p>
                        </div>
                        <button
                          onClick={() => setCheckoutMode(true)}
                          className="min-w-[132px] rounded-full bg-white/95 px-4 py-2.5 text-sm font-bold text-blue-700 shadow-[0_10px_24px_rgba(255,255,255,0.22)] transition hover:bg-white"
                        >
                          {t.startCheckout} →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {!userData.isLoggedIn && !showAuthForm && (
                  <div className="bg-white rounded-[2rem] p-5 shadow-[0_18px_55px_rgba(15,23,42,0.06)] space-y-5">
                    <div className="mx-auto h-14 w-14 rounded-[1.75rem] bg-blue-50 text-blue-600 flex items-center justify-center text-2xl shadow-sm">→</div>
                    <div className="text-center space-y-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-gray-400">{t.profile}</p>
                      <h2 className="text-xl font-bold leading-snug">{t.loginPrompt}</h2>
                    </div>
                    <button onClick={() => setShowAuthForm(true)} className="w-full py-4 rounded-[1.8rem] bg-blue-600 text-white text-base font-semibold shadow-lg shadow-blue-100/40">{t.start}</button>
                    <button onClick={() => { window.location.href = `tel:${CONTACT_PHONE}`; }} className="w-full py-4 rounded-[1.8rem] border border-blue-600 text-blue-600 text-base font-semibold bg-white">{t.contact}</button>
                  </div>
                )}

                {showAuthForm && (
                  <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <button onClick={() => setShowAuthForm(false)} className="text-blue-600 font-semibold">← {t.back}</button>
                      <span className="text-sm text-gray-500">{t.registration}</span>
                    </div>
                    <h2 className="text-2xl font-bold">{t.profile}</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-gray-400 uppercase">{t.name}</label>
                        <input
                          type="text"
                          value={userData.name}
                          onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                          className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                          placeholder={t.name}
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 uppercase">{t.phone}</label>
                        <input
                          type="tel"
                          value={userData.phone}
                          onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                          className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                          placeholder={t.phone}
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 uppercase">{t.address}</label>
                        <textarea
                          value={userData.address}
                          onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                          className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                          placeholder={t.address}
                          rows={3}
                        />
                      </div>
                    </div>
                    <button
                      disabled={!isFormValid}
                      onClick={handleCompleteRegistration}
                      className={`w-full py-4 rounded-3xl text-white font-semibold ${isFormValid ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'}`}
                    >
                      {t.save}
                    </button>
                  </div>
                )}

                {userData.isLoggedIn && (
                  <div className="bg-white rounded-3xl shadow-sm p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-3xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">M</div>
                        <div>
                          <p className="text-xs text-gray-400">{t.profileLabel}</p>
                          <h2 className="text-xl font-bold">{userData.name}</h2>
                          <p className="text-sm text-gray-500">{userData.phone}</p>
                          <p className="text-sm text-gray-500">{userData.address}</p>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setUserData({ name: '', phone: '', address: '', deliveryType: 'delivery', isLoggedIn: false })} className="w-full py-4 rounded-3xl bg-red-50 text-red-600 font-semibold">{t.logout}</button>
                  </div>
                )}

                <div className="bg-white rounded-[2rem] p-2 shadow-[0_12px_30px_rgba(15,23,42,0.06)] space-y-3">
                  <button className="w-full flex items-center justify-between rounded-[1.5rem] bg-gray-100 py-4 px-4 text-gray-700 font-semibold shadow-sm">
                    <span className="flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-lg">🏬</span>{t.branches}</span>
                    <span className="text-gray-400">›</span>
                  </button>
                  <button className="w-full flex items-center justify-between rounded-[1.5rem] bg-gray-100 py-4 px-4 text-gray-700 font-semibold shadow-sm">
                    <span className="flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-lg">📄</span>{t.about}</span>
                    <span className="text-gray-400">›</span>
                  </button>
                  <button onClick={() => setShowLanguageModal(true)} className="w-full flex items-center justify-between rounded-[1.5rem] bg-gray-100 py-4 px-4 text-gray-700 font-semibold shadow-sm">
                    <span className="flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-lg">🌐</span>{t.selectLanguage}</span>
                    <span className="text-gray-400">›</span>
                  </button>
                </div>
              </div>
            )}
          </main>

          {showLanguageModal && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center px-4 py-6">
              <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl">
                <h2 className="text-xl font-semibold mb-4">{t.selectLanguage}</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => setLanguage('uz')}
                    className={`w-full text-left rounded-3xl border px-4 py-4 ${language === 'uz' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-200 text-gray-700 bg-white'}`}
                  >
                    {t.uzbek}
                  </button>
                  <button
                    onClick={() => setLanguage('ru')}
                    className={`w-full text-left rounded-3xl border px-4 py-4 ${language === 'ru' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-200 text-gray-700 bg-white'}`}
                  >
                    {t.russian}
                  </button>
                </div>
                <button onClick={() => setShowLanguageModal(false)} className="mt-4 w-full rounded-3xl bg-blue-600 text-white py-4 font-semibold">{t.choose}</button>
              </div>
            </div>
          )}

          {showOrderConfirmation && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
              <div className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-xl text-center space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-4xl">
                    ✅
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold">{t.orderSuccessTitle}</h2>
                  <p className="text-gray-600">{t.orderSuccessText}</p>
                </div>
                <button
                  onClick={() => {
                    setShowOrderConfirmation(false);
                    setActiveView('menu');
                  }}
                  className="w-full py-4 rounded-[1.8rem] bg-blue-600 text-white font-semibold shadow-lg shadow-blue-100/40"
                >
                  {t.menu}
                </button>
              </div>
            </div>
          )}

          <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 shadow-sm">
            <div className="flex">
              <button
                onClick={() => { setActiveView('menu'); setCheckoutMode(false); setShowAuthForm(false); }}
                className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 ${activeView === 'menu' ? 'text-blue-600' : 'text-gray-400'}`}
              >
                <span className="text-xl">📋</span>
                <span className="text-[11px] font-semibold">{t.menu}</span>
              </button>
              <button
                onClick={() => { setActiveView('cart'); setCheckoutMode(false); setShowAuthForm(false); }}
                className={`relative flex-1 py-3 flex flex-col items-center justify-center gap-1 ${activeView === 'cart' ? 'text-blue-600' : 'text-gray-400'}`}
              >
                <span className="text-xl">🛒</span>
                {cartQuantity > 0 && (
                  <span className="absolute top-2 right-10 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                    {cartQuantity}
                  </span>
                )}
                <span className="text-[11px] font-semibold">{t.cart}</span>
              </button>
              <button
                onClick={() => { setActiveView('profile'); setCheckoutMode(false); setShowAuthForm(false); }}
                className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 ${activeView === 'profile' ? 'text-blue-600' : 'text-gray-400'}`}
              >
                <span className="text-xl">👤</span>
                <span className="text-[11px] font-semibold">{t.profile}</span>
              </button>
            </div>
          </footer>
        </div>
        )} />
    </Routes>
  );
}
