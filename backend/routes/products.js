import express from 'express';
import mongoose from 'mongoose';
import { gzipSync } from 'zlib';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';
import { getFallbackDb, saveFallbackDb } from '../utils/dbFallback.js';

const router = express.Router();

const CACHE_TTL_MS = 5 * 60 * 1000;
let productsCache = { full: null, card: null, cardGzip: null, expiresAt: 0 };

const invalidateProductsCache = () => {
  productsCache = { full: null, card: null, cardGzip: null, expiresAt: 0 };
};

const toCardShape = (products) =>
  products.map((p) => ({
    _id: p._id,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    updatedAt: p.updatedAt,
    images: Array.isArray(p.images) && p.images.length > 0 ? [p.images[0]] : [],
  }));

const toCardUrlShape = (products) =>
  products.map((p) => {
    const version = p.updatedAt ? new Date(p.updatedAt).getTime() : '';
    return {
      _id: p._id,
      name: p.name,
      price: p.price,
      mrp: p.mrp,
      updatedAt: p.updatedAt,
      imagePath: version ? `/products/${p._id}/image?v=${version}` : `/products/${p._id}/image`,
    };
  });

const sendCardResponse = (req, res, cardList, noCache = false) => {
  res.set(
    'Cache-Control',
    noCache ? 'no-store, no-cache, must-revalidate' : 'public, max-age=15, stale-while-revalidate=60'
  );
  if (req.query.urls === '1') {
    return res.json(toCardUrlShape(cardList));
  }
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!noCache && acceptEncoding.includes('gzip') && productsCache.cardGzip) {
    res.set('Content-Encoding', 'gzip');
    res.set('Vary', 'Accept-Encoding');
    res.type('application/json');
    return res.send(productsCache.cardGzip);
  }
  return res.json(cardList);
};

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const isCard = req.query.card === '1';
    const noCache = req.query.nocache === '1' || Boolean(req.query._t);
    const now = Date.now();

    if (!noCache && now < productsCache.expiresAt) {
      if (isCard && productsCache.card) {
        return sendCardResponse(req, res, productsCache.card, false);
      }
      if (!isCard && productsCache.full) {
        res.set('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
        return res.json(productsCache.full);
      }
    }

    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    let products;
    if (mongoose.connection.readyState === 1) {
      const query = Product.find({}).sort({ createdAt: -1 });
      if (isCard) {
        query.select('name price mrp images updatedAt').slice('images', 1);
      }
      products = await query.lean();

      // Only cache real MongoDB results (never cache fallback DB on cold start)
      if (isCard) {
        productsCache.card = products;
        productsCache.cardGzip = gzipSync(Buffer.from(JSON.stringify(products)));
        productsCache.expiresAt = now + CACHE_TTL_MS;
        return sendCardResponse(req, res, products, noCache);
      } else {
        productsCache.full = products;
        productsCache.card = toCardShape(products);
        productsCache.cardGzip = gzipSync(Buffer.from(JSON.stringify(productsCache.card)));
      }
      productsCache.expiresAt = now + CACHE_TTL_MS;
    } else {
      const db = getFallbackDb();
      const list = db.products || [];
      products = isCard ? toCardShape(list) : list;
    }

    res.set(
      'Cache-Control',
      noCache ? 'no-store, no-cache, must-revalidate' : 'public, max-age=15, stale-while-revalidate=60'
    );
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Serve primary product image as binary (cached by browser/CDN)
// @route   GET /api/products/:id/image
// @access  Public
router.get('/:id/image', async (req, res) => {
  try {
    const id = req.params.id;
    let firstImage = null;

    const cachedList = productsCache.card || productsCache.full;
    if (Array.isArray(cachedList)) {
      const hit = cachedList.find((p) => String(p._id) === String(id));
      if (hit && Array.isArray(hit.images) && hit.images[0]) {
        firstImage = hit.images[0];
      }
    }

    if (!firstImage) {
      if (mongoose.connection.readyState !== 1) {
        await connectDB();
      }
      if (mongoose.connection.readyState === 1) {
        const doc = await Product.findById(id).select('images').slice('images', 1).lean();
        firstImage = doc?.images?.[0] || null;
      } else {
        const db = getFallbackDb();
        const hit = (db.products || []).find((p) => String(p._id) === String(id));
        firstImage = hit?.images?.[0] || null;
      }
    }

    if (!firstImage) {
      return res.redirect('/images/product-pouch.webp');
    }

    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(firstImage);
    if (match) {
      const mimeType = match[1];
      const buffer = Buffer.from(match[2], 'base64');
      res.set('Content-Type', mimeType);
      res.set(
        'Cache-Control',
        req.query.v ? 'public, max-age=86400, stale-while-revalidate=604800' : 'public, max-age=60'
      );
      return res.send(buffer);
    }

    return res.redirect(firstImage);
  } catch (error) {
    return res.redirect('/images/product-pouch.webp');
  }
});

// @desc    Get a single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const product = await Product.findById(req.params.id);
      if (product) {
        res.json(product);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    } else {
      const db = getFallbackDb();
      const product = db.products.find(p => p._id === req.params.id);
      if (product) {
        res.json(product);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { name, price, mrp, description, images, benefits } = req.body;

  try {
    if (!name || !price || !description || !images || images.length === 0) {
      return res.status(400).json({ message: 'Name, price, description, and at least one image are required' });
    }

    const cleanMrp = mrp !== undefined && mrp !== '' && mrp !== null ? Number(mrp) : undefined;
    const validMrp = cleanMrp && !isNaN(cleanMrp) && cleanMrp > 0 ? cleanMrp : undefined;

    if (mongoose.connection.readyState === 1) {
      const product = new Product({
        name,
        price,
        ...(validMrp !== undefined ? { mrp: validMrp } : {}),
        description,
        images,
        benefits: benefits || [],
      });
      const createdProduct = await product.save();
      invalidateProductsCache();
      res.status(201).json(createdProduct);
    } else {
      const db = getFallbackDb();
      const newProduct = {
        _id: 'prod-' + Date.now(),
        name,
        price: Number(price),
        ...(validMrp !== undefined ? { mrp: validMrp } : {}),
        description,
        images,
        benefits: benefits || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.products.push(newProduct);
      saveFallbackDb(db);
      invalidateProductsCache();
      res.status(201).json(newProduct);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  const { name, price, mrp, description, images, benefits } = req.body;

  try {
    if (mongoose.connection.readyState === 1) {
      const product = await Product.findById(req.params.id);
      if (product) {
        if (typeof name === 'string' && name.trim()) product.name = name.trim();
        if (price !== undefined) {
          const cleanPrice = typeof price === 'string' ? Number(price.replace(/[^0-9.]/g, '')) : Number(price);
          if (!isNaN(cleanPrice)) {
            product.price = cleanPrice;
          }
        }
        if (mrp !== undefined) {
          if (mrp === '' || mrp === null || Number(mrp) <= 0) {
            product.mrp = undefined;
          } else {
            const cleanMrp = typeof mrp === 'string' ? Number(mrp.replace(/[^0-9.]/g, '')) : Number(mrp);
            if (!isNaN(cleanMrp) && cleanMrp > 0) {
              product.mrp = cleanMrp;
            }
          }
        }
        if (typeof description === 'string' && description.trim()) product.description = description.trim();
        if (images && Array.isArray(images) && images.length > 0) {
          product.images = images;
        }
        if (benefits !== undefined) {
          product.benefits = benefits;
        }

        const updatedProduct = await product.save();
        invalidateProductsCache();
        res.json(updatedProduct);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    } else {
      const db = getFallbackDb();
      const productIndex = db.products.findIndex(p => p._id === req.params.id);
      if (productIndex !== -1) {
        const cleanPrice = price !== undefined
          ? (typeof price === 'string' ? Number(price.replace(/[^0-9.]/g, '')) : Number(price))
          : db.products[productIndex].price;

        const cleanMrp = mrp !== undefined
          ? (mrp === '' || mrp === null || Number(mrp) <= 0
              ? undefined
              : Number(String(mrp).replace(/[^0-9.]/g, '')))
          : db.products[productIndex].mrp;

        db.products[productIndex] = {
          ...db.products[productIndex],
          name: name || db.products[productIndex].name,
          price: !isNaN(cleanPrice) ? cleanPrice : db.products[productIndex].price,
          mrp: cleanMrp && !isNaN(cleanMrp) && cleanMrp > 0 ? cleanMrp : undefined,
          description: description || db.products[productIndex].description,
          images: (images && Array.isArray(images) && images.length > 0) ? images : db.products[productIndex].images,
          benefits: benefits !== undefined ? benefits : db.products[productIndex].benefits,
          updatedAt: new Date().toISOString()
        };
        saveFallbackDb(db);
        invalidateProductsCache();
        res.json(db.products[productIndex]);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const product = await Product.findById(req.params.id);
      if (product) {
        await Product.deleteOne({ _id: req.params.id });
        invalidateProductsCache();
        res.json({ message: 'Product removed' });
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    } else {
      const db = getFallbackDb();
      const productIndex = db.products.findIndex(p => p._id === req.params.id);
      if (productIndex !== -1) {
        db.products.splice(productIndex, 1);
        saveFallbackDb(db);
        invalidateProductsCache();
        res.json({ message: 'Product removed' });
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
