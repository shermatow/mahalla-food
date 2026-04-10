import { useEffect, useState } from 'react';
import { catalogApi } from '../api/catalogApi';

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [newCategory, setNewCategory] = useState({ uz: '', ru: '' });
  const [newProduct, setNewProduct] = useState({
    nameUz: '',
    nameRu: '',
    price: '',
    category: '',
    image: ''
  });
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [editCategoryNameUz, setEditCategoryNameUz] = useState('');
  const [editCategoryNameRu, setEditCategoryNameRu] = useState('');
  const [editingProductId, setEditingProductId] = useState(null);
  const [activeTab, setActiveTab] = useState('categories');
  const [errorMessage, setErrorMessage] = useState('');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    loadCatalog();
  }, []);

  const loadCatalog = async () => {
    try {
      const catalog = await catalogApi.getCatalog({ forceRefresh: true });
      setCategories(catalog.categories);
      setProducts(catalog.products);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage('Catalogni serverdan yuklab bo‘lmadi.');
    }
  };

  const addCategory = async () => {
    if (!newCategory.uz.trim() || !newCategory.ru.trim()) return;

    try {
      await catalogApi.createCategory({
        label: { uz: newCategory.uz.trim(), ru: newCategory.ru.trim() },
      });
      setNewCategory({ uz: '', ru: '' });
      setShowCategoryForm(false);
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Kategoriyani saqlab bo‘lmadi.');
    }
  };

  const startEditCategory = (cat) => {
    setEditCategoryId(cat.id);
    setEditCategoryNameUz(cat.label.uz);
    setEditCategoryNameRu(cat.label.ru);
  };

  const saveCategoryEdit = async () => {
    if (!editCategoryNameUz.trim() || !editCategoryNameRu.trim()) return;

    try {
      await catalogApi.updateCategory(editCategoryId, {
        label: { uz: editCategoryNameUz, ru: editCategoryNameRu },
      });
      cancelCategoryEdit();
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Kategoriyani yangilab bo‘lmadi.');
    }
  };

  const cancelCategoryEdit = () => {
    setEditCategoryId(null);
    setEditCategoryNameUz('');
    setEditCategoryNameRu('');
  };

  const startEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setShowProductForm(true);
    setNewProduct({
      nameUz: prod.name.uz,
      nameRu: prod.name.ru,
      price: prod.price.toString(),
      category: prod.cat,
      image: prod.img,
    });
  };

  const saveProductEdit = async () => {
    if (!newProduct.nameUz || !newProduct.nameRu || !newProduct.price || !newProduct.category || !newProduct.image) return;

    try {
      await catalogApi.updateProduct(editingProductId, {
        name: { uz: newProduct.nameUz, ru: newProduct.nameRu },
        price: parseInt(newProduct.price, 10),
        cat: newProduct.category,
        img: newProduct.image,
      });
      cancelProductEdit();
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Mahsulotni yangilab bo‘lmadi.');
    }
  };

  const cancelProductEdit = () => {
    setEditingProductId(null);
    setShowProductForm(false);
    setNewProduct({ nameUz: '', nameRu: '', price: '', category: '', image: '' });
  };

  const addProduct = async () => {
    if (!newProduct.nameUz || !newProduct.nameRu || !newProduct.price || !newProduct.category || !newProduct.image) return;
    if (editingProductId) {
      await saveProductEdit();
      return;
    }

    try {
      await catalogApi.createProduct({
        name: { uz: newProduct.nameUz, ru: newProduct.nameRu },
        price: parseInt(newProduct.price, 10),
        cat: newProduct.category,
        img: newProduct.image,
      });
      setShowProductForm(false);
      setNewProduct({ nameUz: '', nameRu: '', price: '', category: '', image: '' });
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Mahsulotni saqlab bo‘lmadi.');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await catalogApi.deleteCategory(id);
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Kategoriyani o‘chirib bo‘lmadi.');
    }
  };

  const deleteProduct = async (id) => {
    try {
      await catalogApi.deleteProduct(id);
      await loadCatalog();
    } catch (error) {
      setErrorMessage('Mahsulotni o‘chirib bo‘lmadi.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
      <div className="max-w-md mx-auto sm:max-w-4xl">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center">Admin paneli</h1>

        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          {errorMessage && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-4 sm:mb-6">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-3 sm:py-2 rounded-lg font-semibold text-sm sm:text-base flex-1 sm:flex-none ${activeTab === 'categories' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Kategoriyalar
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-3 sm:py-2 rounded-lg font-semibold text-sm sm:text-base flex-1 sm:flex-none ${activeTab === 'products' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Mahsulotlar
            </button>
          </div>

          {activeTab === 'categories' && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg sm:text-xl font-semibold">Kategoriyalarni boshqarish</h2>
                <button
                  onClick={() => setShowCategoryForm((prev) => !prev)}
                  className="bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                >
                  {showCategoryForm ? 'Yopish' : 'Qo‘shish'}
                </button>
              </div>
              {showCategoryForm && (
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-2 mb-4">
                  <input
                    type="text"
                    value={newCategory.uz}
                    onChange={(e) => setNewCategory((prev) => ({ ...prev, uz: e.target.value }))}
                    placeholder="Kategoriya nomi (o‘zbekcha)"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                  />
                  <input
                    type="text"
                    value={newCategory.ru}
                    onChange={(e) => setNewCategory((prev) => ({ ...prev, ru: e.target.value }))}
                    placeholder="Kategoriya nomi (ruscha)"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                  />
                  <button
                    onClick={addCategory}
                    className="bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                  >
                    Saqlash
                  </button>
                  <button
                    onClick={() => {
                      setShowCategoryForm(false);
                      setNewCategory({ uz: '', ru: '' });
                    }}
                    className="bg-gray-200 text-gray-700 px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                  >
                    Bekor qilish
                  </button>
                </div>
              )}
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-gray-50 p-3 rounded-lg">
                    {editCategoryId === cat.id ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editCategoryNameUz}
                            onChange={(e) => setEditCategoryNameUz(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-base"
                            placeholder="Kategoriya nomi (o‘zbekcha)"
                          />
                          <input
                            type="text"
                            value={editCategoryNameRu}
                            onChange={(e) => setEditCategoryNameRu(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-base"
                            placeholder="Kategoriya nomi (ruscha)"
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={cancelCategoryEdit}
                            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700"
                          >
                            Bekor qilish
                          </button>
                          <button
                            onClick={saveCategoryEdit}
                            className="px-3 py-2 rounded-lg bg-blue-600 text-white"
                          >
                            Saqlash
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-sm sm:text-base flex-1 mr-2">{cat.label.uz} / {cat.label.ru}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditCategory(cat)}
                            className="px-3 py-2 rounded-lg bg-yellow-200 text-yellow-900 text-sm sm:text-base"
                          >
                            Tahrirlash
                          </button>
                          <button
                            onClick={() => deleteCategory(cat.id)}
                            className="px-3 py-2 rounded-lg text-red-600 hover:text-red-800 text-sm sm:text-base"
                          >
                            O‘chirish
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg sm:text-xl font-semibold">Mahsulotlarni boshqarish</h2>
                {!editingProductId && (
                  <button
                    onClick={() => setShowProductForm((prev) => !prev)}
                    className="bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                  >
                    {showProductForm ? 'Yopish' : 'Qo‘shish'}
                  </button>
                )}
              </div>
              {(showProductForm || editingProductId) && (
                <>
                  <div className="space-y-3 sm:space-y-4 mb-4">
                    <input
                      type="text"
                      value={newProduct.nameUz}
                      onChange={(e) => setNewProduct({...newProduct, nameUz: e.target.value})}
                      placeholder="Mahsulot nomi (o‘zbekcha)"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                    />
                    <input
                      type="text"
                      value={newProduct.nameRu}
                      onChange={(e) => setNewProduct({...newProduct, nameRu: e.target.value})}
                      placeholder="Mahsulot nomi (ruscha)"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-2">
                      <input
                        type="number"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                        placeholder="Narx"
                        className="w-full min-w-0 border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                      />
                      <select
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        className="w-full min-w-0 border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                      >
                        <option value="">Kategoriyani tanlang</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.label.uz}</option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="url"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                      placeholder="Rasm havolasi"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <button
                      onClick={addProduct}
                      className="flex-1 w-full bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                    >
                      {editingProductId ? 'O‘zgarishlarni saqlash' : 'Mahsulot qo‘shish'}
                    </button>
                    <button
                      onClick={cancelProductEdit}
                      className="flex-1 w-full bg-gray-200 text-gray-700 px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                    >
                      {editingProductId ? 'Tahrirlashni bekor qilish' : 'Bekor qilish'}
                    </button>
                  </div>
                </>
              )}

              <div className="space-y-3 sm:space-y-4">
                {products.map((prod) => (
                  <div key={prod.id} className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                    <div className="flex gap-3">
                      <img src={prod.img} alt={prod.name.uz} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{prod.name.uz}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{prod.name.ru}</p>
                        <p className="text-blue-600 font-bold text-sm sm:text-base mt-1">{prod.price.toLocaleString()} сум</p>
                        <p className="text-xs text-gray-500 mt-1">Kategoriya: {categories.find(c => c.id === prod.cat)?.label.uz || prod.cat}</p>
                      </div>
                      <div className="flex flex-col gap-2 sm:gap-1">
                      <button
                        onClick={() => startEditProduct(prod)}
                        className="text-yellow-700 bg-yellow-100 rounded-lg px-2 py-1 text-sm sm:text-base"
                      >
                        Tahrirlash
                      </button>
                      <button
                        onClick={() => deleteProduct(prod.id)}
                        className="text-red-600 hover:text-red-800 rounded-lg px-2 py-1 text-sm sm:text-base"
                      >
                        O‘chirish
                      </button>
                    </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <a href="/" className="text-blue-600 hover:text-blue-800 font-semibold text-base sm:text-lg">← Ilovaga qaytish</a>
        </div>
      </div>
    </div>
  );
}