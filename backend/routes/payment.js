import express from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { getFallbackDb, saveFallbackDb } from '../utils/dbFallback.js';

const router = express.Router();

const createRazorpayOrder = async ({ amount, currency, receipt, keyId, keySecret }) => {
  try {
    const mod = await import('razorpay');
    const RazorpayCtor =
      typeof mod.default === 'function'
        ? mod.default
        : typeof mod.default?.default === 'function'
          ? mod.default.default
          : mod.Razorpay;

    if (typeof RazorpayCtor !== 'function') {
      const err = new Error('Razorpay constructor not found');
      err.code = 'ERR_MODULE_NOT_FOUND';
      throw err;
    }

    const razorpay = new RazorpayCtor({ key_id: keyId, key_secret: keySecret });
    return await razorpay.orders.create({ amount, currency, receipt });
  } catch (importErr) {
    if (importErr?.code !== 'ERR_MODULE_NOT_FOUND') {
      throw importErr;
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency, receipt }),
    });

    const data = await response.json();
    if (!response.ok) {
      const err = new Error(data?.error?.description || 'Failed to create Razorpay order');
      err.statusCode = response.status;
      throw err;
    }
    return data;
  }
};

const markOrderAsPaid = async ({ razorpayOrderId, razorpayPaymentId }) => {
  if (!razorpayOrderId) return null;

  if (mongoose.connection.readyState === 1) {
    const updated = await Order.findOneAndUpdate(
      { razorpayOrderId },
      {
        status: 'Paid',
        paymentStatus: 'Paid',
        paymentMethod: 'Razorpay',
        razorpayPaymentId,
      },
      { new: true }
    );
    if (updated) return updated;
  }

  const db = getFallbackDb();
  const idx = (db.orders || []).findIndex((o) => o.razorpayOrderId === razorpayOrderId);
  if (idx !== -1) {
    db.orders[idx].status = 'Paid';
    db.orders[idx].paymentStatus = 'Paid';
    db.orders[idx].paymentMethod = 'Razorpay';
    db.orders[idx].razorpayPaymentId = razorpayPaymentId;
    db.orders[idx].updatedAt = new Date().toISOString();
    saveFallbackDb(db);
    return db.orders[idx];
  }

  return null;
};

const resolveProduct = async (productId, productName) => {
  const isFallbackId = typeof productId === 'string' && productId.startsWith('prod-');
  const trimmedName = typeof productName === 'string' ? productName.trim() : '';
  let product = null;

  if (mongoose.connection.readyState === 1 && !isFallbackId && productId) {
    try {
      product = await Product.findById(productId).lean();
    } catch {
      product = null;
    }
    if (!product && trimmedName) {
      try {
        product = await Product.findOne({ name: trimmedName }).lean();
      } catch {
        product = null;
      }
    }
  }

  if (!product) {
    const db = getFallbackDb();
    const list = db.products || [];
    product =
      (productId ? list.find((p) => p._id === productId) : null) ||
      (trimmedName ? list.find((p) => p.name?.toLowerCase() === trimmedName.toLowerCase()) : null);
  }

  return product;
};

// @desc    Create a Razorpay order (amount calculated strictly on backend from product price * quantity)
// @route   POST /api/create-order
// @access  Public
router.post('/create-order', async (req, res) => {
  const { productId, productName, quantity = 1, items, currency = 'INR', receipt, customerDetails } = req.body;

  const requestedItems =
    Array.isArray(items) && items.length > 0
      ? items
      : productId || productName
        ? [{ productId, productName, quantity }]
        : [];

  if (requestedItems.length === 0) {
    return res.status(400).json({
      message: 'Valid productId and quantity (>= 1) are required',
    });
  }

  const resolvedItems = [];
  let amountInPaise = 0;
  let totalQty = 0;

  for (const item of requestedItems) {
    const itemQty = Number(item.quantity || 1);
    if (!Number.isInteger(itemQty) || itemQty < 1) {
      return res.status(400).json({ message: 'Valid quantity (>= 1) is required' });
    }
    const prod = await resolveProduct(item.productId, item.productName);
    if (!prod) {
      return res.status(404).json({ message: 'Product not found' });
    }
    resolvedItems.push({
      product: prod._id,
      name: prod.name,
      price: Number(prod.price),
      quantity: itemQty,
    });
    amountInPaise += Math.round(Number(prod.price) * itemQty * 100);
    totalQty += itemQty;
  }

  const product = resolvedItems[0];
  const qty = totalQty;
  const isFallbackId = typeof product.product === 'string' && product.product.startsWith('prod-');
  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    return res.status(400).json({
      message: 'Amount must be at least 100 paise (₹1.00)',
    });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) {
    return res.status(401).json({
      message: 'Razorpay credentials are not configured',
    });
  }

  try {
    const order = await createRazorpayOrder({
      amount: amountInPaise,
      currency: String(currency || 'INR').toUpperCase(),
      receipt: receipt || `rcpt_${Date.now()}`,
      keyId,
      keySecret,
    });

    // Save a Pending order immediately before opening Razorpay modal so mobile UPI app-switches never lose customer details
    let dbOrderId = null;
    if (customerDetails && customerDetails.name && customerDetails.phone && customerDetails.address) {
      const totalPrice = amountInPaise / 100;
      if (mongoose.connection.readyState === 1 && !isFallbackId) {
        try {
          const pendingOrder = await Order.create({
            user: customerDetails.user || null,
            name: customerDetails.name,
            phone: customerDetails.phone,
            alternatePhone: customerDetails.alternatePhone || undefined,
            email: customerDetails.email,
            address: customerDetails.address,
            landmark: customerDetails.landmark || undefined,
            district: customerDetails.district,
            state: customerDetails.state || 'Kerala',
            country: customerDetails.country || 'India',
            pinCode: customerDetails.pinCode,
            product: product.product,
            items: resolvedItems,
            quantity: qty,
            totalPrice,
            status: 'Pending',
            paymentMethod: 'Razorpay',
            paymentStatus: 'Pending',
            razorpayOrderId: order.id,
          });
          dbOrderId = pendingOrder._id;
        } catch (orderErr) {
          console.error('Pre-save pending order skipped:', orderErr.message);
        }
      } else {
        try {
          const db = getFallbackDb();
          const newOrder = {
            _id: 'ord-' + Date.now(),
            user: customerDetails.user || null,
            name: customerDetails.name,
            phone: customerDetails.phone,
            alternatePhone: customerDetails.alternatePhone || '',
            email: customerDetails.email,
            address: customerDetails.address,
            landmark: customerDetails.landmark || '',
            district: customerDetails.district,
            state: customerDetails.state || 'Kerala',
            country: customerDetails.country || 'India',
            pinCode: customerDetails.pinCode,
            product: {
              _id: product.product,
              name: product.name,
              price: product.price,
            },
            items: resolvedItems,
            quantity: qty,
            totalPrice,
            status: 'Pending',
            paymentMethod: 'Razorpay',
            paymentStatus: 'Pending',
            razorpayOrderId: order.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          db.orders.push(newOrder);
          saveFallbackDb(db);
          dbOrderId = newOrder._id;
        } catch (fallbackErr) {
          console.error('Pre-save fallback order skipped:', fallbackErr.message);
        }
      }
    }

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      dbOrderId,
    });
  } catch (error) {
    const statusCode = error?.statusCode === 401 ? 401 : 500;
    const message =
      error?.error?.description ||
      error?.message ||
      'Failed to create Razorpay order';
    return res.status(statusCode).json({ message });
  }
});

// @desc    Verify Razorpay payment signature and mark pre-saved order as Paid
// @route   POST /api/verify-payment
// @access  Public
router.post('/verify-payment', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      success: false,
      message: 'Missing required payment verification fields',
    });
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keySecret) {
    return res.status(500).json({
      success: false,
      message: 'Razorpay secret key is not configured',
    });
  }

  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(generatedSignature, 'utf8');
  const receivedBuffer = Buffer.from(String(razorpay_signature), 'utf8');

  const isValid =
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!isValid) {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment signature',
    });
  }

  const updatedOrder = await markOrderAsPaid({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
  });

  return res.status(200).json({
    success: true,
    message: 'Payment verified successfully',
    razorpay_order_id,
    razorpay_payment_id,
    orderUpdated: Boolean(updatedOrder),
  });
});

// @desc    Razorpay webhook to capture mobile UPI payments even if customer closes browser
// @route   POST /api/razorpay-webhook
// @access  Public (verified via Razorpay API / Webhook Secret)
router.post('/razorpay-webhook', async (req, res) => {
  try {
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
    const signature = req.headers['x-razorpay-signature'];

    if (webhookSecret && signature) {
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');
      if (expected !== signature) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }
    }

    const event = req.body?.event;
    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = req.body?.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id || req.body?.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;

      if (orderId && paymentId) {
        // Double-check directly with Razorpay API if webhook secret is not configured
        if (!webhookSecret) {
          const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
          const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
          if (!keyId || !keySecret) {
            return res.status(500).json({ message: 'Razorpay credentials missing' });
          }
          const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
          const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
            headers: { Authorization: `Basic ${authHeader}` },
          });
          const rzpPayment = await rzpRes.json();
          if (!rzpRes.ok || rzpPayment.status !== 'captured' || rzpPayment.order_id !== orderId) {
            return res.status(400).json({ message: 'Payment not captured' });
          }
        }

        await markOrderAsPaid({ razorpayOrderId: orderId, razorpayPaymentId: paymentId });
      }
    }

    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
