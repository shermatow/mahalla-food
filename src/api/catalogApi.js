const API_BASE_URL = '/api';
const CATALOG_CACHE_KEY = 'mahallaFoodCatalogCache';
const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readCatalogCache() {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem(CATALOG_CACHE_KEY);

    if (!rawValue) {
      return null;
    }

    const parsedValue = JSON.parse(rawValue);

    if (!parsedValue?.data || !parsedValue?.savedAt) {
      return null;
    }

    return parsedValue;
  } catch (error) {
    console.warn('Could not read catalog cache', error);
    return null;
  }
}

function writeCatalogCache(data) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({
      data,
      savedAt: Date.now(),
    }));
  } catch (error) {
    console.warn('Could not write catalog cache', error);
  }
}

async function parseResponse(response) {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const catalogApi = {
  getCachedCatalog() {
    return readCatalogCache()?.data || null;
  },

  isCatalogCacheFresh() {
    const cachedValue = readCatalogCache();

    if (!cachedValue) {
      return false;
    }

    return Date.now() - cachedValue.savedAt < CATALOG_CACHE_TTL_MS;
  },

  async getCatalog(options = {}) {
    const { forceRefresh = false } = options;

    if (!forceRefresh && this.isCatalogCacheFresh()) {
      const cachedCatalog = this.getCachedCatalog();

      if (cachedCatalog) {
        return cachedCatalog;
      }
    }

    const response = await fetch(`${API_BASE_URL}/catalog`);
    const catalog = await parseResponse(response);
    writeCatalogCache(catalog);
    return catalog;
  },

  async createCategory(payload) {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  async updateCategory(id, payload) {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  async deleteCategory(id) {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'DELETE',
    });

    return parseResponse(response);
  },

  async createProduct(payload) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  async updateProduct(id, payload) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  async deleteProduct(id) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });

    return parseResponse(response);
  },

  async createOrder(payload) {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },
};