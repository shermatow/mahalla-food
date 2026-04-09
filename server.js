import cors from 'cors';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultCategories, defaultProducts } from './shared/catalogDefaults.js';

const app = express();
const port = Number(process.env.API_PORT || 3001);
const botToken = process.env.BOT_TOKEN || '';
const orderChatId = process.env.ORDER_CHAT_ID || '';
const frontendOrigin = process.env.FRONTEND_ORIGIN || '';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, 'data');
const catalogFilePath = path.join(dataDir, 'catalog.json');
const ordersFilePath = path.join(dataDir, 'orders.json');

app.use(cors(
  frontendOrigin
    ? {
        origin: frontendOrigin,
      }
    : undefined,
));
app.use(express.json());

async function ensureDataFile(filePath, defaultValue) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, `${JSON.stringify(defaultValue, null, 2)}\n`, 'utf8');
  }
}

async function readJsonFile(filePath, defaultValue) {
  await ensureDataFile(filePath, defaultValue);
  const fileContent = await fs.readFile(filePath, 'utf8');
  return JSON.parse(fileContent);
}

async function writeJsonFile(filePath, value) {
  await ensureDataFile(filePath, value);
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function readCatalog() {
  return readJsonFile(catalogFilePath, {
    categories: defaultCategories,
    products: defaultProducts,
  });
}

async function writeCatalog(catalog) {
  await writeJsonFile(catalogFilePath, catalog);
}

async function readOrders() {
  return readJsonFile(ordersFilePath, []);
}

async function writeOrders(orders) {
  await writeJsonFile(ordersFilePath, orders);
}

function buildOrderMessage(order) {
  return [
    '🆕 Yangi buyurtma!',
    '',
    `👤 Mijoz: ${order.customer.name}`,
    `📞 Telefon: ${order.customer.phone}`,
    `📍 Manzil: ${order.customer.address}`,
    `🚚 Yetkazib berish: ${order.customer.deliveryType}`,
    '',
    '📋 Mahsulotlar:',
    ...order.items.map((item) => `• ${item.product} - ${item.qty} dona - ${Number(item.price).toLocaleString('uz-UZ')} сум`),
    '',
    `💰 Jami: ${Number(order.total).toLocaleString('uz-UZ')} сум`,
    `⏰ Vaqt: ${new Date(order.timestamp).toLocaleString('uz-UZ')}`,
  ].join('\n');
}

async function sendOrderToTelegram(order) {
  if (!botToken || !orderChatId) {
    console.warn('BOT_TOKEN yoki ORDER_CHAT_ID topilmadi. Buyurtma Telegram ga yuborilmadi.');
    return;
  }

  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chat_id: orderChatId,
      text: buildOrderMessage(order),
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new Error(`Telegram order send failed: ${response.status} ${responseText}`);
  }
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

app.get('/api/catalog', async (_request, response) => {
  const catalog = await readCatalog();
  response.json(catalog);
});

app.post('/api/categories', async (request, response) => {
  const catalog = await readCatalog();
  const { label } = request.body;

  if (!label?.uz || !label?.ru) {
    response.status(400).json({ message: 'Category labels are required.' });
    return;
  }

  const categoryId = String(label.uz).trim().toLowerCase().replace(/\s+/g, '-');
  const exists = catalog.categories.some((item) => item.id === categoryId);

  if (exists) {
    response.status(409).json({ message: 'Category already exists.' });
    return;
  }

  const newCategory = { id: categoryId, label };
  catalog.categories.push(newCategory);
  await writeCatalog(catalog);
  response.status(201).json(newCategory);
});

app.put('/api/categories/:id', async (request, response) => {
  const catalog = await readCatalog();
  const category = catalog.categories.find((item) => item.id === request.params.id);

  if (!category) {
    response.status(404).json({ message: 'Category not found.' });
    return;
  }

  category.label = request.body.label;
  await writeCatalog(catalog);
  response.json(category);
});

app.delete('/api/categories/:id', async (request, response) => {
  const catalog = await readCatalog();
  catalog.categories = catalog.categories.filter((item) => item.id !== request.params.id);
  catalog.products = catalog.products.filter((item) => item.cat !== request.params.id);
  await writeCatalog(catalog);
  response.status(204).end();
});

app.post('/api/products', async (request, response) => {
  const catalog = await readCatalog();
  const { name, price, cat, img } = request.body;

  if (!name?.uz || !name?.ru || !price || !cat || !img) {
    response.status(400).json({ message: 'Product fields are required.' });
    return;
  }

  const newProduct = {
    id: Date.now(),
    name,
    price: Number(price),
    cat,
    img,
  };

  catalog.products.push(newProduct);
  await writeCatalog(catalog);
  response.status(201).json(newProduct);
});

app.put('/api/products/:id', async (request, response) => {
  const catalog = await readCatalog();
  const product = catalog.products.find((item) => String(item.id) === request.params.id);

  if (!product) {
    response.status(404).json({ message: 'Product not found.' });
    return;
  }

  product.name = request.body.name;
  product.price = Number(request.body.price);
  product.cat = request.body.cat;
  product.img = request.body.img;
  await writeCatalog(catalog);
  response.json(product);
});

app.delete('/api/products/:id', async (request, response) => {
  const catalog = await readCatalog();
  catalog.products = catalog.products.filter((item) => String(item.id) !== request.params.id);
  await writeCatalog(catalog);
  response.status(204).end();
});

app.post('/api/orders', async (request, response) => {
  const orders = await readOrders();
  const order = {
    id: Date.now(),
    ...request.body,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  await writeOrders(orders);

  try {
    await sendOrderToTelegram(order);
  } catch (error) {
    console.error(error.message);
  }

  response.status(201).json(order);
});

app.listen(port, async () => {
  await ensureDataFile(catalogFilePath, {
    categories: defaultCategories,
    products: defaultProducts,
  });
  await ensureDataFile(ordersFilePath, []);
  console.log(`API server ishga tushdi: http://localhost:${port}`);
});