import { useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Admin from './components/Admin';
import logo from './assets/mahalla-logo.jpg';
import { catalogApi } from './api/catalogApi';
import { defaultCategories, defaultProducts } from '../shared/catalogDefaults.js';

const translations = {
  uz: {
    appName: 'Mahalla Food',
    appSubtitle: 'by SH&M',
    delivery: 'Dostavka',
    addressLabel: 'Adres dostavki',
    pickup: 'Samovivoz',
    menu: 'Menyu',
    cart: 'Korzinа',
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
    orderTitle: 'O‘rnatsirish',
    phone: 'Telefon raqam',
    address: 'Manzil',
    selectLanguage: 'Tilni tanlash',
    uzbek: "O'zbek tili",
    russian: 'Русский',
    choose: 'Tanlash',
    logout: 'Chiqish',
    profileLabel: 'Profil',
    branches: 'Filiallarimiz',
    about: 'Kompaniya haqida',
    languageButton: 'Til',
    back: 'Orqaga',
    orderCompleted: 'Buyurtma qabul qilindi! Konsolga JSON yozildi.',
    contactInfo: 'Biz bilan bog‘lanish: +998 90 123 45 67',
    deliveryTypeLabel: 'Dostavka',
    pickupOption: 'Samovivoz',
    search: 'Qidiruv',
    noResults: 'Qidiruv bo‘yicha natija topilmadi',
    noResultsHelp: 'Qidiruv uchun boshqa so‘z kiriting yoki tabni almashtiring.',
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
    loginPrompt: 'Это необходимо, чтобы начать заказывать продукцию и отслеживать ее.',
    start: 'Начать',
    contact: 'Связаться',
    name: 'Имя',
    orderTitle: 'Оформление',
    phone: 'Телефон',
    address: 'Адрес',
    selectLanguage: 'Язык приложения',
    uzbek: "O'zbek tili",
    russian: 'Русский',
    choose: 'Выбрать',
    logout: 'Выйти',
    profileLabel: 'Профиль',
    branches: 'Наши филиалы',
    about: 'О компании',
    languageButton: 'Язык',
    back: 'Назад',
    orderCompleted: 'Заказ принят! JSON записан в консоль.',
    contactInfo: 'Связаться с нами: +998 90 123 45 67',
    deliveryTypeLabel: 'Доставка',
    pickupOption: 'Самовывоз',
    search: 'Поиск',
    noResults: 'Поиск не дал результатов',
    noResultsHelp: 'Введите другой запрос или смените категорию.',
  },
};

const STORAGE_KEY = 'lotosMiniAppUser';
const STORAGE_ADMIN = 'lotosAdminLoggedIn';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '@sh&m@';

export default function App() {
  const [activeView, setActiveView] = useState('menu');
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [activeTab, setActiveTab] = useState('shashlik');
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
  const [categories, setCategories] = useState(defaultCategories);
  const [products, setProducts] = useState(defaultProducts);
  const t = translations[language];

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.isLoggedIn) {
          setUserData((prev) => ({ ...prev, ...parsed }));
          if (parsed.language) setLanguage(parsed.language);
          setActiveView('profile');
        }
      }
    } catch (error) {
      console.warn('Could not load saved user data', error);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    catalogApi.getCatalog()
      .then((catalog) => {
        if (!isMounted) {
          return;
        }

        setCategories(catalog.categories);
        setProducts(catalog.products);
      })
      .catch((error) => {
        console.warn('Could not load categories/products from API', error);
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
      setAdminError('Parol noto‘g‘ri');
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
      const matchesTab = item.cat === activeTab;
      const matchesQuery = !query || item.name[language].toLowerCase().includes(query);
      return matchesTab && matchesQuery;
    });
  }, [activeTab, searchTerm, language, products]);

  const AdminRoute = () => {
    if (adminLoggedIn) {
      return <Admin />;
    }

    return (
      <div className="min-h-screen bg-[#f4f5fb] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-xl">
          <h1 className="text-2xl font-bold mb-4 text-center">Admin Login</h1>
          <p className="text-sm text-gray-500 mb-6 text-center">Iltimos, admin panelga kirish uchun login va parol kiriting.</p>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Login</label>
              <input
                value={adminLogin}
                onChange={(e) => setAdminLogin(e.target.value)}
                className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Parol</label>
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
              Kirish
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Routes>
      <Route path="/admin" element={<AdminRoute />} />
      <Route path="/" element={
        <div className="max-w-md mx-auto min-h-screen bg-[#f4f5fb] pb-28 text-gray-900 font-sans">
          <header className="bg-white p-4 sticky top-0 z-40 border-b border-gray-200 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-[1.5rem] overflow-hidden bg-gray-100 shadow-sm">
                  <img
                    src={logo}
                    alt="Mahalla Hood Logo"
                    className="w-full h-full object-cover"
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
                    <label className="text-xs text-gray-400 uppercase">Ismingiz</label>
                    <input
                      type="text"
                      value={userData.name}
                      onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder="Alijon"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase">Telefon raqam</label>
                    <input
                      type="tel"
                      value={userData.phone}
                      onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase">Manzil</label>
                    <textarea
                      value={userData.address}
                      onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                      className="mt-2 w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none"
                      placeholder="Toshkent sh, Yunusobod..."
                      rows={3}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm p-4 space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{t.itemsCount}</span>
                    <span>{cartItems.length} ta</span>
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
                  <div className="mb-4">
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`${t.search}...`}
                      className="w-full border border-gray-200 rounded-3xl px-4 py-3 outline-none bg-gray-50"
                    />
                  </div>
                )}
                <div className="bg-white rounded-[2rem] p-4 shadow-sm">
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setActiveTab(category.id)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${activeTab === category.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                      >
                        {category.label[language]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-[2rem] p-6 shadow-[0_12px_24px_rgba(15,23,42,0.06)] text-center">
                      <p className="text-lg font-semibold">{t.noResults}</p>
                      <p className="text-gray-500 mt-2">{t.noResultsHelp}</p>
                    </div>
                  ) : (
                    filteredProducts.map((product) => (
                      <div key={product.id} className="bg-white rounded-[2rem] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] flex gap-3 hover:-translate-y-0.5 transition">
                        <img src={product.img} alt={product.name[language]} className="w-28 h-28 rounded-3xl object-cover" />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">{product.name[language]}</h3>
                            <p className="text-blue-600 font-black text-xl mt-2">{product.price.toLocaleString()} сум</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => removeFromCart(product.id)}
                                className="w-9 h-9 rounded-full bg-gray-100 text-blue-600 font-bold"
                              >
                                -
                              </button>
                              <span className="font-bold">{cart[product.id] || 0}</span>
                              <button
                                type="button"
                                onClick={() => addToCart(product.id)}
                                className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm text-gray-500">{((product.price * (cart[product.id] || 0))).toLocaleString()} сум</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : activeView === 'cart' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">{t.cart}</h1>
                    <p className="text-sm text-gray-500">{cartItems.length} ta mahsulot</p>
                  </div>
                  <button onClick={() => setActiveView('menu')} className="text-blue-600 font-semibold">{t.menu}</button>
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
                      <div key={item.id} className="bg-white rounded-3xl p-4 shadow-sm flex gap-3">
                        <img src={item.img} alt={item.name[language]} className="w-24 h-24 rounded-3xl object-cover" />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name[language]}</h3>
                          <p className="text-sm text-gray-500 mt-1">{item.qty} x {item.price.toLocaleString()} сум</p>
                          <p className="mt-3 font-bold">{(item.qty * item.price).toLocaleString()} сум</p>
                        </div>
                      </div>
                    ))}

                    <div className="bg-white rounded-3xl p-4 shadow-sm flex justify-between items-center">
                      <span className="text-gray-500">{t.total}</span>
                      <span className="text-xl font-bold">{totalAmount.toLocaleString()} сум</span>
                    </div>

                    <button
                      onClick={() => setCheckoutMode(true)}
                      className="w-full py-4 rounded-3xl bg-blue-600 text-white font-semibold"
                    >
                      {t.checkout}
                    </button>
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
                    <button onClick={() => alert(t.contactInfo)} className="w-full py-4 rounded-[1.8rem] border border-blue-600 text-blue-600 text-base font-semibold bg-white">{t.contact}</button>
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
                      {t.choose}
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
                  <h2 className="text-2xl font-bold">Sizning buyurtmangiz qabul qilindi</h2>
                  <p className="text-gray-600">Tez orada yetkazib beriladi. Rahmat!</p>
                </div>
                <button
                  onClick={() => {
                    setShowOrderConfirmation(false);
                    setActiveView('menu');
                  }}
                  className="w-full py-4 rounded-[1.8rem] bg-blue-600 text-white font-semibold shadow-lg shadow-blue-100/40"
                >
                  Menyu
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
      } />
    </Routes>
  );
}
