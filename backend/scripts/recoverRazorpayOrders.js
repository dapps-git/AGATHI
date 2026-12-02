import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const EMAIL_REGEX = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

const normalizePhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return '0000000000';
};

const normalizePin = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 6) return digits;
  return '000000';
};

const normalizeEmail = (raw) => {
  const val = String(raw || '').trim();
  return EMAIL_REGEX.test(val) ? val : 'recovered@agadinaturals.com';
};

const run = async () => {
  const args = process.argv.slice(2);
  const daysArg = args.find((a) => a.startsWith('--days='));
  const days = daysArg ? Math.max(1, Number(daysArg.split('=')[1]) || 3) : 3;
  const includeTest = args.includes('--include-test');
  const dryRun = args.includes('--dry-run');

  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !keySecret) {
    console.error('Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in .env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agadhichoornam');
  console.log('Connected to MongoDB');

  const products = await Product.find({}).lean();
  if (!products.length) {
    console.error('No products found in MongoDB. Aborting.');
    process.exit(1);
  }

  const fromTimestamp = Math.floor(Date.now() / 1000) - days * 24 * 60 * 60;
  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const res = await fetch(
    `https://api.razorpay.com/v1/payments?from=${fromTimestamp}&count=100`,
    { headers: { Authorization: `Basic ${authHeader}` } }
  );
  const data = await res.json();

  if (!res.ok) {
    console.error('Razorpay API error:', data?.error?.description || res.status);
    process.exit(1);
  }

  const payments = (data.items || []).filter((p) => p.status === 'captured');
  console.log(`Found ${payments.length} captured payment(s) in the last ${days} day(s).`);

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const p of payments) {
    if (!includeTest && p.amount <= 100) {
      skipped++;
      continue;
    }

    const existing = await Order.findOne({
      $or: [
        ...(p.id ? [{ razorpayPaymentId: p.id }] : []),
        ...(p.order_id ? [{ razorpayOrderId: p.order_id }] : []),
      ],
    });

    if (existing) {
      if (existing.status !== 'Paid' || existing.paymentStatus !== 'Paid') {
        if (!dryRun) {
          existing.status = 'Paid';
          existing.paymentStatus = 'Paid';
          existing.paymentMethod = 'Razorpay';
          existing.razorpayPaymentId = p.id;
          await existing.save();
        }
        updated++;
        console.log(`[UPDATED -> Paid] ${p.id} (${existing.name})`);
      } else {
        skipped++;
      }
      continue;
    }

    const totalPrice = p.amount / 100;
    const desc = String(p.description || '').toLowerCase();
    const matchedProduct =
      products.find((prod) => prod.name.toLowerCase() === desc) ||
      products.find((prod) => desc && prod.name.toLowerCase().includes(desc)) ||
      products.find((prod) => Number(prod.price) === totalPrice) ||
      products[0];

    const qty = Math.max(1, Math.round(totalPrice / (Number(matchedProduct.price) || totalPrice)));
    const notes = p.notes && !Array.isArray(p.notes) ? p.notes : {};
    const email = normalizeEmail(p.email);
    const phone = normalizePhone(p.contact);
    const fallbackName =
      notes.name ||
      (email !== 'recovered@agadinaturals.com' ? email.split('@')[0] : `Customer ${phone.slice(-4)}`);

    const orderDoc = {
      name: String(fallbackName).trim(),
      phone,
      email,
      address: String(notes.address || 'Recovered from Razorpay (check notes/contact)').trim(),
      district: String(notes.district || 'Kerala').trim(),
      state: String(notes.state || 'Kerala').trim(),
      country: 'India',
      pinCode: normalizePin(notes.pinCode),
      product: matchedProduct._id,
      quantity: qty,
      totalPrice,
      status: 'Paid',
      paymentMethod: 'Razorpay',
      paymentStatus: 'Paid',
      razorpayOrderId: p.order_id || undefined,
      razorpayPaymentId: p.id,
      createdAt: new Date(p.created_at * 1000),
      updatedAt: new Date(),
    };

    if (!dryRun) {
      await Order.create(orderDoc);
    }
    inserted++;
    console.log(
      `[${dryRun ? 'DRY-RUN INSERT' : 'INSERTED'}] ${p.id} | ₹${totalPrice} | ${orderDoc.name} | ${phone} | ${orderDoc.district}`
    );
  }

  console.log(`Done. Inserted: ${inserted}, Updated: ${updated}, Skipped: ${skipped}`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Recovery failed:', err);
  process.exit(1);
});

