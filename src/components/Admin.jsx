import { useEffect, useState } from 'react';
import { catalogApi } from '../api/catalogApi';

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [newCategory, setNewCategory] = useState('');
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

  useEffect(() => {
    loadCatalog();
  }, []);

  const loadCatalog = async () => {
    try {
      const catalog = await catalogApi.getCatalog();
      setCategories(catalog.categories);
      setProducts(catalog.products);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage('Catalogni serverdan yuklab bo‘lmadi.');
    }
  };

  const addCategory = async () => {
    if (!newCategory.trim()) return;

    try {
      await catalogApi.createCategory({
        label: { uz: newCategory, ru: newCategory },
      });
      setNewCategory('');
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
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center">Admin Panel</h1>

        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          {errorMessage && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-4 sm:mb-6">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-3 sm:py-2 rounded-lg font-semibold text-sm sm:text-base flex-1 sm:flex-none ${activeTab === 'categories' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Categories
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-3 sm:py-2 rounded-lg font-semibold text-sm sm:text-base flex-1 sm:flex-none ${activeTab === 'products' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Products
            </button>
          </div>

          {activeTab === 'categories' && (
            <div>
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Manage Categories</h2>
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                />
                <button
                  onClick={addCategory}
                  className="bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                >
                  Add
                </button>
              </div>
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
                            placeholder="Category name (Uzbek)"
                          />
                          <input
                            type="text"
                            value={editCategoryNameRu}
                            onChange={(e) => setEditCategoryNameRu(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-base"
                            placeholder="Category name (Russian)"
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={cancelCategoryEdit}
                            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={saveCategoryEdit}
                            className="px-3 py-2 rounded-lg bg-blue-600 text-white"
                          >
                            Save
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
                            Edit
                          </button>
                          <button
                            onClick={() => deleteCategory(cat.id)}
                            className="px-3 py-2 rounded-lg text-red-600 hover:text-red-800 text-sm sm:text-base"
                          >
                            Delete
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
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Manage Products</h2>
              <div className="space-y-3 sm:space-y-4 mb-4">
                <input
                  type="text"
                  value={newProduct.nameUz}
                  onChange={(e) => setNewProduct({...newProduct, nameUz: e.target.value})}
                  placeholder="Product name (Uzbek)"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                />
                <input
                  type="text"
                  value={newProduct.nameRu}
                  onChange={(e) => setNewProduct({...newProduct, nameRu: e.target.value})}
                  placeholder="Product name (Russian)"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    placeholder="Price"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                  />
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.label.uz}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="url"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                  placeholder="Image URL"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 sm:py-2 text-base"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  onClick={addProduct}
                  className="flex-1 w-full bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                >
                  {editingProductId ? 'Save Changes' : 'Add Product'}
                </button>
                {editingProductId && (
                  <button
                    onClick={cancelProductEdit}
                    className="flex-1 w-full bg-gray-200 text-gray-700 px-4 py-3 sm:py-2 rounded-lg font-semibold text-base"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="space-y-3 sm:space-y-4">
                {products.map((prod) => (
                  <div key={prod.id} className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                    <div className="flex gap-3">
                      <img src={prod.img} alt={prod.name.uz} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{prod.name.uz}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{prod.name.ru}</p>
                        <p className="text-blue-600 font-bold text-sm sm:text-base mt-1">{prod.price.toLocaleString()} сум</p>
                        <p className="text-xs text-gray-500 mt-1">Category: {categories.find(c => c.id === prod.cat)?.label.uz || prod.cat}</p>
                      </div>
                      <div className="flex flex-col gap-2 sm:gap-1">
                      <button
                        onClick={() => startEditProduct(prod)}
                        className="text-yellow-700 bg-yellow-100 rounded-lg px-2 py-1 text-sm sm:text-base"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteProduct(prod.id)}
                        className="text-red-600 hover:text-red-800 rounded-lg px-2 py-1 text-sm sm:text-base"
                      >
                        Delete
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
          <a href="/" className="text-blue-600 hover:text-blue-800 font-semibold text-base sm:text-lg">← Back to App</a>
        </div>
      </div>
    </div>
  );
}