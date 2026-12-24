require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '5mb' }));

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const localhostMatch = /^http:\/\/localhost:\d+$/.test(origin);
    if (localhostMatch) return callback(null, true);
    callback(new Error('Origin is not allowed by CORS.'));
  },
}));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const isGmailAddress = (email) =>
  /^[^\s@]+@gmail\.com$/i.test(String(email || '').trim());

const isStrongPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

const isPhone = (phone) => /^[6-9]\d{9}$/.test(String(phone || ''));

const validateLaptop = (laptop) => {
  const required = ['brand', 'name', 'processor', 'ram', 'storage', 'screen', 'use', 'image'];
  return (
    required.every((field) => String(laptop[field] || '').trim()) &&
    Number.isFinite(Number(laptop.price)) &&
    Number(laptop.price) > 0 &&
    Number.isFinite(Number(laptop.oldPrice)) &&
    Number(laptop.oldPrice) >= Number(laptop.price) &&
    Number.isFinite(Number(laptop.rating)) &&
    Number(laptop.rating) >= 0 &&
    Number(laptop.rating) <= 5
  );
};

const authenticate = (req, res, next) => {
  const authorization = req.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }

  try {
    req.user = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Authentication token is invalid or expired.' });
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('is_admin, role')
      .eq('phone', req.user.phone)
      .maybeSingle();

    if (error || !data || (data.role !== 'admin' && !data.is_admin)) {
      return res.status(403).json({ error: 'Administrator access is required.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify administrator access.' });
  }
};

const requireSeller = async (req, res, next) => {
  try {
    const { data: profile } = await supabase
      .from('seller_profiles')
      .select('status')
      .eq('user_phone', req.user.phone)
      .maybeSingle();

    if (!profile) {
      return res.status(403).json({ error: 'Seller access is required.' });
    }
    if (profile.status !== 'approved') {
      return res.status(403).json({
        error: 'Seller account is not approved yet. Status: ' + (profile.status || 'pending'),
      });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify seller access.' });
  }
};

const requireSellerOrPending = async (req, res, next) => {
  try {
    const { data: profile } = await supabase
      .from('seller_profiles')
      .select('status')
      .eq('user_phone', req.user.phone)
      .maybeSingle();

    if (!profile) {
      return res.status(403).json({ error: 'Seller access is required.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify seller access.' });
  }
};

const requirePhoneOwner = (req, res, next) => {
  if (req.user.phone !== req.params.phone) {
    return res.status(403).json({ error: 'You cannot access another user account.' });
  }
  next();
};

const createToken = (user) =>
  jwt.sign(
    {
      phone: user.phone,
      email: user.email,
      is_admin: Boolean(user.is_admin),
      role: user.role || 'customer',
      seller_status: user.seller_status || null,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

const publicUser = (user) => ({
  name: user.name,
  phone: user.phone,
  email: user.email,
  is_admin: Boolean(user.is_admin),
  role: user.role || 'customer',
  seller_status: user.seller_status || null,
});

const getFrontendUrl = () =>
  String(process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();

const findSupabaseAuthUser = async (email) => {
  let page = 1;
  do {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const found = (data?.users || []).find(
      (user) => String(user.email || '').toLowerCase() === email
    );
    if (found) return found;
    if (!data?.users || data.users.length < 1000) return null;
    page += 1;
  } while (page <= 10);
  return null;
};

const ensureSupabaseAuthUser = async (email) => {
  const existing = await findSupabaseAuthUser(email);
  if (existing) return existing;

  const password = `${crypto.randomBytes(24).toString('base64url')}Aa1!`;
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    const raced = await findSupabaseAuthUser(email);
    if (raced) return raced;
    throw error;
  }
  return data.user;
};

const issueResetToken = (email) =>
  jwt.sign(
    { purpose: 'password_reset', email },
    process.env.RESET_TOKEN_SECRET || process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

const verifyResetToken = (token) => {
  try {
    const payload = jwt.verify(
      token,
      process.env.RESET_TOKEN_SECRET || process.env.JWT_SECRET
    );
    if (payload?.purpose !== 'password_reset' || !payload?.email) return null;
    return String(payload.email).toLowerCase();
  } catch {
    return null;
  }
};

const resolveFrontendUrl = (req) => {
  const origin = req?.get?.('origin');
  if (origin && (allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin))) {
    return origin;
  }
  return String(process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();
};

const sendPasswordResetEmail = async (email, resetLink) => {
  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.EMAIL_FROM;
  const fromName = process.env.EMAIL_FROM_NAME || 'ShopHub';
  if (!apiKey || !fromEmail) {
    if (process.env.SMTP_DEV_LOG === 'true') {
      console.warn(`[Brevo not configured] Password reset link for ${email}:\n${resetLink}`);
      return true;
    }
    return false;
  }

  const htmlContent = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#f5f6f8">
      <div style="background:#fff;border-radius:10px;padding:32px;box-shadow:0 2px 8px rgba(0,0,0,0.06)">
        <h2 style="color:#131921;margin:0 0 12px">Reset Your ShopHub Password</h2>
        <p style="color:#1f2937;font-size:15px;line-height:1.6">Hello,</p>
        <p style="color:#1f2937;font-size:15px;line-height:1.6">We received a request to reset your ShopHub account password.</p>
        <p style="color:#1f2937;font-size:15px;line-height:1.6">Click the button below to create a new password.</p>
        <p style="text-align:center;margin:28px 0">
          <a href="${resetLink}" style="background:#131921;color:#fff;padding:14px 28px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:600">Reset My Password</a>
        </p>
        <p style="color:#6b7280;font-size:13px;line-height:1.6">This link is valid for a limited time and can only be used once.</p>
        <p style="color:#6b7280;font-size:13px;line-height:1.6">If you did not request this password reset, please ignore this email.</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
        <p style="color:#6b7280;font-size:12px;margin:0">Thank you,<br>ShopHub Team</p>
      </div>
    </div>
  `;

  const textContent = `Hello,\n\nWe received a request to reset your ShopHub account password.\n\nUse this link to create a new password (valid for 1 hour, single use):\n${resetLink}\n\nIf you did not request this password reset, please ignore this email.\n\nThank you,\nShopHub Team`;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email }],
        subject: 'Reset Your ShopHub Password',
        htmlContent,
        textContent,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      console.warn('Brevo email failed:', response.status, errorBody.slice(0, 500));
      return false;
    }
    return true;
  } catch (error) {
    console.warn('Brevo request failed:', error.message);
    return false;
  }
};

app.post('/api/auth/forgot-password', passwordResetLimiter, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!isGmailAddress(email)) {
    return res.status(400).json({ error: 'Enter a valid Gmail address ending in @gmail.com.' });
  }

  try {
    const { data: user } = await supabase
      .from('users')
      .select('phone, email')
      .eq('email', email)
      .maybeSingle();

    if (user) {
      await ensureSupabaseAuthUser(email);
      const token = issueResetToken(email);
      const resetLink = `${resolveFrontendUrl(req)}/reset-password#access_token=${encodeURIComponent(token)}`;
      const sent = await sendPasswordResetEmail(email, resetLink);
      if (!sent) {
        return res.status(502).json({
          error: 'Email delivery is not configured. Set SMTP_HOST/SMTP_USER/SMTP_PASS in server/.env and restart the server.',
        });
      }
    }

    res.json({
      ok: true,
      message: 'If an account exists for that Gmail address, we have sent a password reset link.',
    });
  } catch (error) {
    console.warn('Password reset email failed:', error.message);
    return res.status(502).json({
      error: 'We could not send the reset email right now. Please try again.',
    });
  }
});

app.post('/api/auth/reset-password', passwordResetLimiter, async (req, res) => {
  const accessToken = String(req.body.accessToken || '');
  const newPassword = String(req.body.password || '');

  if (!accessToken) {
    return res.status(400).json({
      error: 'This reset link is invalid or has expired. Please request a new reset link.',
    });
  }
  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({
      error: 'Password needs 8+ characters with uppercase, lowercase, a number and a special character.',
    });
  }

  const email = verifyResetToken(accessToken);
  if (!email) {
    return res.status(400).json({
      error: 'This reset link is invalid or has expired. Please request a new reset link.',
    });
  }

  try {
    const { data: user } = await supabase
      .from('users')
      .select('phone, email')
      .eq('email', email)
      .maybeSingle();

    if (!user) {
      return res.status(400).json({
        error: 'This reset link is invalid or has expired. Please request a new reset link.',
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const { error: updateError } = await supabase
      .from('users')
      .update({ password_hash: passwordHash })
      .eq('phone', user.phone);

    if (updateError) {
      console.warn('Custom password update failed:', updateError.message);
      return res.status(500).json({ error: 'Unable to update the password. Please try again.' });
    }

    const authUser = await findSupabaseAuthUser(email);
    if (authUser) {
      const { error: authError } = await supabase.auth.admin.updateUserById(authUser.id, {
        password: newPassword,
      });
      if (authError) {
        console.warn('Supabase auth password update failed:', authError.message);
      }
    }

    res.json({
      ok: true,
      message: 'Your password has been updated. You can log in with your new password.',
    });
  } catch (error) {
    console.warn('Password reset failed:', error.message);
    return res.status(500).json({ error: 'Unable to update the password. Please try again.' });
  }
});

app.get('/api/health', async (req, res) => {
  const { error } = await supabase.from('laptops').select('id').limit(1);
  if (error) {
    return res.status(503).json({
      status: 'error',
      message: 'Supabase database is unavailable.',
    });
  }
  res.json({ status: 'ok', message: 'ShopHub API and Supabase are running' });
});

app.get('/api/laptops', async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets, is_featured, best_seller, low_stock_threshold')
    .order('rating', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load laptops from Supabase.' });
  }

  res.json({
    products: data.map((laptop) => ({
      id: laptop.id,
      brand: laptop.brand,
      name: laptop.name,
      price: laptop.price,
      oldPrice: laptop.old_price,
      description: laptop.description,
      processor: laptop.processor,
      ram: laptop.ram,
      storage: laptop.storage,
      screen: laptop.screen,
      graphics: laptop.graphics,
      battery: laptop.battery,
      os: laptop.os,
      weight: laptop.weight,
      imageUrl: laptop.image_url,
      rating: laptop.rating,
      stock: laptop.stock,
      purchaseCount: laptop.purchase_count,
      category: laptop.use_type,
      use: laptop.use_type,
      image: laptop.image,
      discountPercentage: laptop.discount_percentage,
      coupon: laptop.coupon,
      shippingInformation: laptop.shipping_information,
      returnPolicy: laptop.return_policy,
      warrantyInformation: laptop.warranty_information,
      sku: laptop.sku,
      availabilityStatus: laptop.availability_status,
      dimensions: laptop.dimensions,
      variants: laptop.variants || [],
      bankOffers: laptop.bank_offers || [],
      material: laptop.material,
      recommendedUses: laptop.recommended_uses,
      shape: laptop.shape,
      careInstructions: laptop.care_instructions,
      includedComponents: laptop.included_components,
      aboutBullets: laptop.about_bullets || [],
      isFeatured: laptop.is_featured,
      bestSeller: laptop.best_seller,
      lowStockThreshold: laptop.low_stock_threshold,
    })),
  });
});

app.get('/api/laptops/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets, is_featured, best_seller, low_stock_threshold')
    .eq('id', req.params.id)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: 'Unable to load the laptop.' });
  }
  if (!data) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }

  const { data: images, error: imagesError } = await supabase
    .from('laptop_images')
    .select('image_url')
    .eq('laptop_id', req.params.id);

  let imageList = data.image_url ? [data.image_url] : [];
  if (!imagesError && Array.isArray(images)) {
    imageList = [...new Set([...imageList, ...images.map((i) => i.image_url)])];
  }

  res.json({
    laptop: {
      id: data.id,
      brand: data.brand,
      name: data.name,
      price: data.price,
      oldPrice: data.old_price,
      description: data.description,
      processor: data.processor,
      ram: data.ram,
      storage: data.storage,
      screen: data.screen,
      graphics: data.graphics,
      battery: data.battery,
      os: data.os,
      weight: data.weight,
      imageUrl: data.image_url,
      images: imageList,
      rating: data.rating,
      stock: data.stock,
      purchaseCount: data.purchase_count,
      use: data.use_type,
      image: data.image,
      discountPercentage: data.discount_percentage,
      coupon: data.coupon,
      shippingInformation: data.shipping_information,
      returnPolicy: data.return_policy,
      warrantyInformation: data.warranty_information,
      sku: data.sku,
      availabilityStatus: data.availability_status,
      dimensions: data.dimensions,
      variants: data.variants || [],
      bankOffers: data.bank_offers || [],
      material: data.material,
      recommendedUses: data.recommended_uses,
      shape: data.shape,
      careInstructions: data.care_instructions,
      includedComponents: data.included_components,
      aboutBullets: data.about_bullets || [],
      isFeatured: data.is_featured,
      bestSeller: data.best_seller,
      lowStockThreshold: data.low_stock_threshold,
    },
  });
});

app.post('/api/laptops', authenticate, requireAdmin, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }
  const id = String(laptop.id || `lap-${Date.now()}`).trim();
  const { data, error } = await supabase
    .from('laptops')
    .insert({
      id,
      brand: laptop.brand,
      name: laptop.name,
      price: laptop.price,
      old_price: laptop.oldPrice,
      description: laptop.description || '',
      processor: laptop.processor,
      ram: laptop.ram,
      storage: laptop.storage,
      screen: laptop.screen,
      graphics: laptop.graphics || '',
      battery: laptop.battery || '',
      os: laptop.os || '',
      weight: laptop.weight || '',
      image_url: laptop.imageUrl || laptop.image || '',
      image: laptop.image || '',
      rating: laptop.rating,
      stock: Number(laptop.stock ?? 0),
      purchase_count: Number(laptop.purchaseCount ?? 0),
      use_type: laptop.use,
      discount_percentage: Number(laptop.discountPercentage ?? 0),
      coupon: laptop.coupon || '',
      shipping_information: laptop.shippingInformation || '',
      return_policy: laptop.returnPolicy || '',
      warranty_information: laptop.warrantyInformation || '',
      sku: laptop.sku || '',
      availability_status: laptop.availabilityStatus || 'In Stock',
      dimensions: laptop.dimensions || '',
      variants: laptop.variants || [],
      bank_offers: laptop.bankOffers || [],
      material: laptop.material || '',
      recommended_uses: laptop.recommendedUses || '',
      shape: laptop.shape || '',
      care_instructions: laptop.careInstructions || '',
      included_components: laptop.includedComponents || '',
      about_bullets: laptop.aboutBullets || [],
      is_featured: Boolean(laptop.isFeatured),
      best_seller: Boolean(laptop.bestSeller),
      low_stock_threshold: Number(laptop.lowStockThreshold ?? 5),
    })
    .select('id')
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create the laptop.' });
  }
  await replaceLaptopImages(id, laptop.images || []);
  res.status(201).json({ laptop: data });
});

const replaceLaptopImages = async (laptopId, images) => {
  if (!Array.isArray(images) || images.length === 0) return;
  const { error } = await supabase
    .from('laptop_images')
    .delete()
    .eq('laptop_id', laptopId);
  if (error) return;
  const rows = images.map((url) => ({ laptop_id: laptopId, image_url: url }));
  await supabase.from('laptop_images').insert(rows);
};

const uploadImageBase64 = async (dataUrl) => {
  const match = /^data:(image\/(jpeg|jpg|png|webp));base64,(.+)$/i.exec(String(dataUrl || ''));
  if (!match) return null;
  const buffer = Buffer.from(match[3], 'base64');
  if (buffer.length > 4 * 1024 * 1024) {
    throw new Error('Image too large (max 4MB).');
  }
  const ext = match[2].toLowerCase() === 'jpg' ? 'jpg' : match[2].toLowerCase();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage
    .from('product-images')
    .upload(fileName, buffer, { contentType: match[1], upsert: false });
  if (error) throw new Error(`Image upload failed: ${error.message}`);
  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
  return data.publicUrl;
};

app.patch('/api/laptops/:id', authenticate, requireAdmin, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }
  const updates = {
    brand: laptop.brand,
    name: laptop.name,
    price: laptop.price,
    old_price: laptop.oldPrice,
    description: laptop.description || '',
    processor: laptop.processor,
    ram: laptop.ram,
    storage: laptop.storage,
    screen: laptop.screen,
    graphics: laptop.graphics || '',
    battery: laptop.battery || '',
    os: laptop.os || '',
    weight: laptop.weight || '',
    image_url: laptop.imageUrl || laptop.image || '',
    image: laptop.image || '',
    rating: laptop.rating,
    stock: Number(laptop.stock ?? 0),
    purchase_count: Number(laptop.purchaseCount ?? 0),
    use_type: laptop.use,
    discount_percentage: Number(laptop.discountPercentage ?? 0),
    coupon: laptop.coupon || '',
    shipping_information: laptop.shippingInformation || '',
    return_policy: laptop.returnPolicy || '',
    warranty_information: laptop.warrantyInformation || '',
    sku: laptop.sku || '',
    availability_status: laptop.availabilityStatus || 'In Stock',
    dimensions: laptop.dimensions || '',
    variants: laptop.variants || [],
    bank_offers: laptop.bankOffers || [],
    material: laptop.material || '',
    recommended_uses: laptop.recommendedUses || '',
    shape: laptop.shape || '',
    care_instructions: laptop.careInstructions || '',
    included_components: laptop.includedComponents || '',
    about_bullets: laptop.aboutBullets || [],
    is_featured: Boolean(laptop.isFeatured),
    best_seller: Boolean(laptop.bestSeller),
    low_stock_threshold: Number(laptop.lowStockThreshold ?? 5),
  };
  const { data, error } = await supabase
    .from('laptops')
    .update(updates)
    .eq('id', req.params.id)
    .select('id')
    .maybeSingle();

  if (error) {
    return res.status(400).json({ error: 'Unable to update the laptop.' });
  }
  if (!data) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }
  await replaceLaptopImages(req.params.id, laptop.images || []);
  res.json({ laptop: data });
});

app.delete('/api/laptops/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('laptops')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete the laptop.' });
  }
  res.status(204).send();
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (
    !name ||
    !isPhone(phone) ||
    !isGmailAddress(email) ||
    !isStrongPassword(password)
  ) {
    return res.status(400).json({
      error: 'Provide a valid name, phone, Gmail address and strong password.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const isAdmin = normalizedEmail === String(process.env.ADMIN_EMAIL || '').toLowerCase();
  const { data, error } = await supabase
    .from('users')
    .insert({
      name: name.trim(),
      phone,
      email: normalizedEmail,
      password_hash: passwordHash,
      is_admin: isAdmin,
    })
    .select('name, phone, email, is_admin')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
    }
    return res.status(500).json({ error: 'Unable to register this account.' });
  }

  res.status(201).json({
    user: publicUser(data),
    token: createToken(data),
  });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!isGmailAddress(email) || typeof password !== 'string') {
    return res.status(400).json({ error: 'A valid Gmail address and password are required.' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, password_hash, is_admin')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (error || !data || !(await bcrypt.compare(password, data.password_hash))) {
    return res.status(401).json({ error: 'Gmail address or password is incorrect.' });
  }

  res.json({
    user: publicUser(data),
    token: createToken(data),
  });
});

app.post('/api/auth/seller-register', authLimiter, async (req, res) => {
  const {
    name, phone, email, password,
    store_name, store_description, business_category,
    business_address, city, state, postal_code,
    store_logo, business_website, registration_details,
  } = req.body;

  if (
    !name || !isPhone(phone) || !isGmailAddress(email) || !isStrongPassword(password)
  ) {
    return res.status(400).json({
      error: 'Provide a valid name, phone, Gmail address and strong password.',
    });
  }
  if (!store_name || !store_name.trim()) {
    return res.status(400).json({ error: 'Store name is required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedStoreSlug = String(store_name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'store';

  const passwordHash = await bcrypt.hash(password, 12);

  const { data: existingByPhone, error: phoneError } = await supabase
    .from('users')
    .select('phone')
    .eq('phone', phone)
    .maybeSingle();

  if (phoneError) {
    return res.status(500).json({ error: 'Unable to verify account availability.' });
  }

  const { data: existingByEmail, error: emailError } = await supabase
    .from('users')
    .select('email')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (emailError) {
    return res.status(500).json({ error: 'Unable to verify account availability.' });
  }

  if (existingByPhone || existingByEmail) {
    return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
  }

  const { data: user, error: insertError } = await supabase
    .from('users')
    .insert({
      name: name.trim(),
      phone,
      email: normalizedEmail,
      password_hash: passwordHash,
    })
    .select('name, phone, email')
    .single();

  if (insertError) {
    if (insertError.code === '23505') {
      return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
    }
    return res.status(500).json({ error: 'Unable to register seller account.' });
  }

  const { error: profileError } = await supabase
    .from('seller_profiles')
    .insert({
      user_phone: user.phone,
      store_name: store_name.trim(),
      store_slug: normalizedStoreSlug,
      store_description: store_description || '',
      business_category: business_category || '',
      business_address: business_address || '',
      city: city || '',
      state: state || '',
      postal_code: postal_code || '',
      store_logo: store_logo || '',
      business_website: business_website || '',
      registration_details: registration_details || '',
      status: 'pending',
    });

  if (profileError) {
    await supabase.from('users').delete().eq('phone', user.phone);
    return res.status(500).json({ error: 'Unable to create seller profile.' });
  }

  res.status(201).json({
    user: publicUser(user),
    token: createToken(user),
    message: 'Seller application submitted. It is pending admin approval.',
  });
});

app.post('/api/auth/seller-login', authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!isGmailAddress(email) || typeof password !== 'string') {
    return res.status(400).json({ error: 'A valid Gmail address and password are required.' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, password_hash')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (error || !data) {
    return res.status(401).json({ error: 'Seller account not found.' });
  }
  if (!(await bcrypt.compare(password, data.password_hash))) {
    return res.status(401).json({ error: 'Seller email or password is incorrect.' });
  }

  // Verify this user has a seller profile
  const { data: profile } = await supabase
    .from('seller_profiles')
    .select('status')
    .eq('user_phone', data.phone)
    .maybeSingle();

  if (!profile) {
    return res.status(401).json({ error: 'Seller profile not found. Please register as a seller first.' });
  }

  res.json({
    user: publicUser({ ...data, role: 'seller', seller_status: profile.status || 'pending' }),
    token: createToken({ ...data, role: 'seller', seller_status: profile.status || 'pending' }),
    message: profile.status === 'approved'
      ? 'Welcome back.'
      : 'Your seller application is pending approval. You can update your store profile.',
  });
});

app.get('/api/seller/profile', authenticate, requireSellerOrPending, async (req, res) => {
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('name, phone, email')
    .eq('phone', req.user.phone)
    .maybeSingle();

  if (userError || !user) {
    return res.status(404).json({ error: 'Seller not found.' });
  }

  const { data: profile, error: profileError } = await supabase
    .from('seller_profiles')
    .select('*')
    .eq('user_phone', req.user.phone)
    .maybeSingle();

  if (profileError) {
    return res.status(500).json({ error: 'Unable to load seller profile.' });
  }

  res.json({
    user: { ...publicUser(user), role: 'seller', seller_status: null },
    profile: profile || null,
  });
});

app.patch('/api/seller/profile', authenticate, requireSellerOrPending, async (req, res) => {
  const {
    store_name, store_description, business_category,
    business_address, city, state, postal_code,
    store_logo, business_website, registration_details,
  } = req.body;

  const updates = {};
  if (store_name !== undefined) updates.store_name = String(store_name || '').trim();
  if (store_description !== undefined) updates.store_description = String(store_description || '');
  if (business_category !== undefined) updates.business_category = String(business_category || '');
  if (business_address !== undefined) updates.business_address = String(business_address || '');
  if (city !== undefined) updates.city = String(city || '');
  if (state !== undefined) updates.state = String(state || '');
  if (postal_code !== undefined) updates.postal_code = String(postal_code || '');
  if (store_logo !== undefined) updates.store_logo = String(store_logo || '');
  if (business_website !== undefined) updates.business_website = String(business_website || '');
  if (registration_details !== undefined) updates.registration_details = String(registration_details || '');
  updates.updated_at = new Date().toISOString();

  if (updates.store_name) {
    const slug = String(updates.store_name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'store';
    updates.store_slug = slug;
  }

  const { data, error } = await supabase
    .from('seller_profiles')
    .upsert({
      user_phone: req.user.phone,
      ...updates,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Store name or slug already exists.' });
    }
    return res.status(500).json({ error: 'Unable to update seller profile.' });
  }

  res.json({ profile: data, message: 'Seller profile updated.' });
});

// Seller: Dashboard stats
app.get('/api/seller/dashboard', authenticate, requireSellerOrPending, async (req, res) => {
  const sellerPhone = req.user.phone;

  const { data: sellerOrders, error: ordersError } = await supabase
    .from('orders')
    .select('id, total, status, date')
    .eq('phone', sellerPhone);

  const totalRevenue = sellerOrders?.reduce((sum, o) => sum + Number(o.total || 0), 0) || 0;
  const totalOrders = sellerOrders?.length || 0;
  const pendingOrders = sellerOrders?.filter((o) => o.status === 'Placed').length || 0;
  const deliveredOrders = sellerOrders?.filter((o) => o.status === 'Delivered').length || 0;
  const cancelledOrders = sellerOrders?.filter((o) => o.status === 'Cancelled').length || 0;

  const { data: sellerProducts } = await supabase
    .from('laptops')
    .select('id, stock, low_stock_threshold')
    .eq('seller_phone', sellerPhone);

  const totalProducts = sellerProducts?.length || 0;
  const lowStockItems = (sellerProducts || []).filter((p) => {
    const stock = Number(p.stock ?? 0);
    const threshold = Number(p.low_stock_threshold ?? 5);
    return stock === 0 || stock <= threshold;
  }).length;

  const { data: lowStockList } = await supabase
    .from('laptops')
    .select('id, name, sku, stock, low_stock_threshold')
    .eq('seller_phone', sellerPhone)
    .lte('stock', 5);

  res.json({
    totalRevenue,
    totalOrders,
    totalProducts,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    lowStockItems,
    lowStockItemsList: lowStockList || [],
    revenueDelta: '+0%',
    ordersDelta: '+0%',
    productsDelta: '+0%',
  });
});

// Seller: Analytics (sales trend)
app.get('/api/seller/analytics', authenticate, requireSellerOrPending, async (req, res) => {
  const sellerPhone = req.user.phone;

  const { data: orders } = await supabase
    .from('orders')
    .select('id, total, date')
    .eq('phone', sellerPhone)
    .order('date', { ascending: false });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const revenueByDay = {};
  (orders || []).forEach((o) => {
    if (new Date(o.date) >= thirtyDaysAgo) {
      const day = o.date.split('T')[0];
      revenueByDay[day] = (revenueByDay[day] || 0) + Number(o.total || 0);
    }
  });

  const salesTrend = Object.entries(revenueByDay).map(([date, revenue]) => ({
    date,
    revenue,
  }));

  res.json({ salesTrend });
});

// Seller: Orders
app.get('/api/seller/orders', authenticate, requireSellerOrPending, async (req, res) => {
  const sellerPhone = req.user.phone;

  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, phone, date, total, status')
    .eq('phone', sellerPhone)
    .order('date', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load orders.' });
  }

  for (const order of orders || []) {
    const { data: items } = await supabase
      .from('order_items')
      .select('laptop_id, brand, name, price, quantity')
      .eq('order_id', order.id)
      .eq('seller_phone', sellerPhone);
    order.items = items || [];
  }

  res.json({ orders: orders || [] });
});

// Seller: Notifications
app.get('/api/seller/notifications', authenticate, requireSellerOrPending, async (req, res) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_phone', req.user.phone)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load notifications.' });
  }

  res.json({ notifications: data || [] });
});

// Seller: List own products
app.get('/api/seller/products', authenticate, requireSellerOrPending, async (req, res) => {
  const sellerPhone = req.user.phone;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
  const status = req.query.status;
  const search = req.query.search;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets, is_featured, best_seller, low_stock_threshold, seller_phone, status', { count: 'exact' })
    .eq('seller_phone', sellerPhone)
    .order('name')
    .range(offset, offset + limit - 1);

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (search) {
    query = query.or(`name.ilike.%${search}%,brand.ilike.%${search}%,sku.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    return res.status(500).json({ error: 'Unable to load products.' });
  }

  res.json({ products: data || [], total: count || 0, page, limit, totalPages: Math.ceil((count || 0) / limit) });
});

// Seller: Get single product
app.get('/api/seller/products/:id', authenticate, requireSellerOrPending, async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('*')
    .eq('id', req.params.id)
    .eq('seller_phone', req.user.phone)
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.json({ product: data });
});

// Seller: Create product
app.post('/api/seller/products', authenticate, requireSeller, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }

  const id = String(laptop.id || `lap-${Date.now()}`).trim();
  const updates = {
    id,
    brand: laptop.brand,
    name: laptop.name,
    price: laptop.price,
    old_price: laptop.oldPrice,
    description: laptop.description || '',
    processor: laptop.processor,
    ram: laptop.ram,
    storage: laptop.storage,
    screen: laptop.screen,
    graphics: laptop.graphics || '',
    battery: laptop.battery || '',
    os: laptop.os || '',
    weight: laptop.weight || '',
    image_url: laptop.imageUrl || laptop.image || '',
    image: laptop.image || '',
    rating: laptop.rating,
    stock: Number(laptop.stock ?? 0),
    purchase_count: Number(laptop.purchaseCount ?? 0),
    use_type: laptop.use,
    discount_percentage: Number(laptop.discountPercentage ?? 0),
    coupon: laptop.coupon || '',
    shipping_information: laptop.shippingInformation || '',
    return_policy: laptop.returnPolicy || '',
    warranty_information: laptop.warrantyInformation || '',
    sku: laptop.sku || '',
    availability_status: laptop.availabilityStatus || 'In Stock',
    dimensions: laptop.dimensions || '',
    variants: laptop.variants || [],
    bank_offers: laptop.bankOffers || [],
    material: laptop.material || '',
    recommended_uses: laptop.recommendedUses || '',
    shape: laptop.shape || '',
    care_instructions: laptop.careInstructions || '',
    included_components: laptop.includedComponents || '',
    about_bullets: laptop.aboutBullets || [],
    is_featured: Boolean(laptop.isFeatured),
    best_seller: Boolean(laptop.bestSeller),
    low_stock_threshold: Number(laptop.lowStockThreshold ?? 5),
    seller_phone: req.user.phone,
    status: laptop.status || 'pending',
  };

  const { data, error } = await supabase
    .from('laptops')
    .insert(updates)
    .select('id')
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create the laptop.' });
  }

  await replaceLaptopImages(id, laptop.images || []);
  res.status(201).json({ laptop: { id } });
});

// Seller: Update own product
app.patch('/api/seller/products/:id', authenticate, requireSeller, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }

  const updates = {
    brand: laptop.brand,
    name: laptop.name,
    price: laptop.price,
    old_price: laptop.oldPrice,
    description: laptop.description || '',
    processor: laptop.processor,
    ram: laptop.ram,
    storage: laptop.storage,
    screen: laptop.screen,
    graphics: laptop.graphics || '',
    battery: laptop.battery || '',
    os: laptop.os || '',
    weight: laptop.weight || '',
    image_url: laptop.imageUrl || laptop.image || '',
    image: laptop.image || '',
    rating: laptop.rating,
    stock: Number(laptop.stock ?? 0),
    purchase_count: Number(laptop.purchaseCount ?? 0),
    use_type: laptop.use,
    discount_percentage: Number(laptop.discountPercentage ?? 0),
    coupon: laptop.coupon || '',
    shipping_information: laptop.shippingInformation || '',
    return_policy: laptop.returnPolicy || '',
    warranty_information: laptop.warrantyInformation || '',
    sku: laptop.sku || '',
    availability_status: laptop.availabilityStatus || 'In Stock',
    dimensions: laptop.dimensions || '',
    variants: laptop.variants || [],
    bank_offers: laptop.bankOffers || [],
    material: laptop.material || '',
    recommended_uses: laptop.recommendedUses || '',
    shape: laptop.shape || '',
    care_instructions: laptop.careInstructions || '',
    included_components: laptop.includedComponents || '',
    about_bullets: laptop.aboutBullets || [],
    is_featured: Boolean(laptop.isFeatured),
    best_seller: Boolean(laptop.bestSeller),
    low_stock_threshold: Number(laptop.lowStockThreshold ?? 5),
    status: laptop.status || 'pending',
  };

  const { data, error } = await supabase
    .from('laptops')
    .update(updates)
    .eq('id', req.params.id)
    .eq('seller_phone', req.user.phone)
    .select('id')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Product not found or not owned by you.' });
  }

  await replaceLaptopImages(req.params.id, laptop.images || []);
  res.json({ laptop: data });
});

// Seller: Delete own product
app.delete('/api/seller/products/:id', authenticate, requireSeller, async (req, res) => {
  const { error } = await supabase
    .from('laptops')
    .delete()
    .eq('id', req.params.id)
    .eq('seller_phone', req.user.phone);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete the product.' });
  }
  res.status(204).send();
});

// Seller: Image upload
app.post('/api/seller/upload', authenticate, requireSeller, async (req, res) => {
  try {
    const url = await uploadImageBase64(req.body?.dataUrl);
    if (!url) {
      return res.status(400).json({ error: 'Provide a valid image data URL (jpeg/png/webp, max 4MB).' });
    }
    res.json({ url });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.patch('/api/users/:phone/name', authenticate, requirePhoneOwner, async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must contain at least two characters.' });
  }

  const { data, error } = await supabase
    .from('users')
    .update({ name })
    .eq('phone', req.params.phone)
    .select('name, phone, email, is_admin')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user: publicUser(data), token: createToken(data) });
});

app.patch('/api/users/:phone/password', authenticate, requirePhoneOwner, async (req, res) => {
  const { current, next } = req.body;
  if (!isStrongPassword(next)) {
    return res.status(400).json({ error: 'The new password is not strong enough.' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('password_hash')
    .eq('phone', req.params.phone)
    .maybeSingle();

  if (error || !data || !(await bcrypt.compare(current, data.password_hash))) {
    return res.status(401).json({ error: 'Your current password is wrong.' });
  }

  const passwordHash = await bcrypt.hash(next, 12);
  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: passwordHash })
    .eq('phone', req.params.phone);

  if (updateError) {
    return res.status(500).json({ error: 'Unable to update the password.' });
  }
  res.json({ message: 'Password updated.' });
});

app.post('/api/orders', authenticate, async (req, res) => {
  const { items, addressId } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart items are required.' });
  }

  // Validate address if provided
  if (addressId) {
    const { data: addr } = await supabase
      .from('addresses')
      .select('id')
      .eq('id', addressId)
      .eq('user_phone', req.user.phone)
      .maybeSingle();
    if (!addr) {
      return res.status(400).json({ error: 'Invalid delivery address.' });
    }
  }

  // Re-validate prices and stock server-side
  const validatedItems = [];
  let total = 0;
  for (const item of items) {
    const { data: lap, error: lapError } = await supabase
      .from('laptops')
      .select('id, brand, name, price, stock')
      .eq('id', item.id)
      .maybeSingle();
    if (lapError || !lap) {
      return res.status(400).json({ error: `Product ${item.id} not found.` });
    }
    const qty = Number(item.quantity) || 1;
    if (qty < 1 || qty > Number(lap.stock ?? 0)) {
      return res.status(400).json({ error: `Insufficient stock for ${lap.name}.` });
    }
    validatedItems.push({ laptop_id: lap.id, brand: lap.brand, name: lap.name, price: Number(lap.price), quantity: qty });
    total += Number(lap.price) * qty;
  }

  const id = 'LS' + Date.now().toString().slice(-8);
  const orderInsert = {
    id,
    phone: req.user.phone,
    date: new Date().toISOString(),
    total,
    status: 'Placed',
  };
  if (addressId) orderInsert.address_id = addressId;

  const { error: orderError } = await supabase.from('orders').insert(orderInsert);
  if (orderError) {
    return res.status(500).json({ error: 'Unable to place this order.' });
  }

  const orderItems = validatedItems.map((item) => ({
    order_id: id,
    laptop_id: item.laptop_id,
    brand: item.brand,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }));
  const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
  if (itemsError) {
    await supabase.from('orders').delete().eq('id', id);
    return res.status(500).json({ error: 'Unable to save the order items.' });
  }

  for (const item of validatedItems) {
    const { data: lap } = await supabase.from('laptops').select('stock').eq('id', item.laptop_id).maybeSingle();
    if (lap) {
      const newStock = Math.max(0, Number(lap.stock ?? 0) - Number(item.quantity));
      await supabase.from('laptops').update({
        stock: newStock,
        availability_status: newStock === 0 ? 'Out of Stock' : newStock <= 5 ? 'Low Stock' : 'In Stock',
      }).eq('id', item.laptop_id);
    }
  }

  await supabase.from('order_status_history').insert({
    order_id: id,
    status: 'Placed',
    note: 'Order placed successfully',
  });

  res.status(201).json({ order: { id, phone: req.user.phone, total, status: 'Placed', items: validatedItems } });
});

app.get('/api/orders/:phone', authenticate, requirePhoneOwner, async (req, res) => {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, phone, date, total, status')
    .eq('phone', req.params.phone)
    .order('date', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load orders.' });
  }

  for (const order of orders) {
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('laptop_id, brand, name, price, quantity')
      .eq('order_id', order.id);

    if (itemsError) {
      return res.status(500).json({ error: 'Unable to load order items.' });
    }
    order.items = items.map((item) => ({
      id: item.laptop_id,
      brand: item.brand,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));
  }

  res.json({ orders });
});

// Admin: Get all orders with pagination
app.get('/api/admin/orders', authenticate, requireAdmin, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
  const status = req.query.status;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('orders')
    .select('id, phone, date, total, status', { count: 'exact' })
    .order('date', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq('status', status);
  }

  const { data: orders, error, count } = await query;

  if (error) {
    return res.status(500).json({ error: 'Unable to load orders.' });
  }

  for (const order of orders) {
    const { data: items } = await supabase
      .from('order_items')
      .select('laptop_id, brand, name, price, quantity')
      .eq('order_id', order.id);
    order.items = items || [];
  }

  res.json({ orders, total: count, page, limit, totalPages: Math.ceil((count || 0) / limit) });
});

// Admin: Get all users
app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, is_admin, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load users.' });
  }
  res.json({ users: data });
});

// Admin: Update user admin status
app.patch('/api/admin/users/:phone/role', authenticate, requireAdmin, async (req, res) => {
  const { is_admin } = req.body;
  if (typeof is_admin !== 'boolean') {
    return res.status(400).json({ error: 'is_admin must be a boolean.' });
  }

  const { data, error } = await supabase
    .from('users')
    .update({ is_admin })
    .eq('phone', req.params.phone)
    .select('name, phone, email, is_admin')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user: publicUser(data) });
});

// Admin: Analytics/Stats
app.get('/api/admin/analytics', authenticate, requireAdmin, async (req, res) => {
  const { data: orders } = await supabase
    .from('orders')
    .select('id, total, status, date')
    .order('date', { ascending: false });

  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total || 0), 0) || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter(o => o.status === 'Placed').length || 0;
  const deliveredOrders = orders?.filter(o => o.status === 'Delivered').length || 0;
  const cancelledOrders = orders?.filter(o => o.status === 'Cancelled').length || 0;
  const statusCounts = orders?.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {}) || {};

  // Total products
  const { data: products } = await supabase
    .from('laptops')
    .select('id, stock, low_stock_threshold');

  const totalProducts = products?.length || 0;
  const lowStockProducts = products?.filter(p => {
    const stock = Number(p.stock ?? 0);
    const threshold = Number(p.low_stock_threshold ?? 5);
    return stock === 0 || stock <= threshold;
  }).length || 0;

  // Total users
  const { data: users } = await supabase
    .from('users')
    .select('id');

  const totalUsers = users?.length || 0;

  // Top selling products
  const { data: orderItems } = await supabase
    .from('order_items')
    .select('laptop_id, brand, name, price, quantity');
  
  const productSales = {};
  orderItems?.forEach(item => {
    const key = item.laptop_id;
    if (!productSales[key]) {
      productSales[key] = { id: item.laptop_id, brand: item.brand, name: item.name, quantity: 0, revenue: 0 };
    }
    productSales[key].quantity += item.quantity;
    productSales[key].revenue += item.price * item.quantity;
  });
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  // Revenue by day (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentOrders = orders?.filter(o => new Date(o.date) >= thirtyDaysAgo) || [];
  const revenueByDay = recentOrders.reduce((acc, o) => {
    const day = o.date.split('T')[0];
    acc[day] = (acc[day] || 0) + Number(o.total || 0);
    return acc;
  }, {});

  res.json({
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    lowStockProducts,
    statusCounts,
    topProducts,
    revenueByDay,
  });
});

// Admin: Categories management
app.get('/api/admin/categories', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  if (error) {
    return res.status(500).json({ error: 'Unable to load categories.' });
  }
  res.json({ categories: data || [] });
});

app.post('/api/admin/categories', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description, parent_id, is_featured } = req.body;
  if (!name || !slug) {
    return res.status(400).json({ error: 'Name and slug are required.' });
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({ name, slug, description, parent_id: parent_id || null, is_featured: Boolean(is_featured) })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create category.' });
  }
  res.status(201).json({ category: data });
});

app.patch('/api/admin/categories/:id', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description, parent_id, is_featured } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (slug !== undefined) updates.slug = slug;
  if (description !== undefined) updates.description = description;
  if (parent_id !== undefined) updates.parent_id = parent_id || null;
  if (is_featured !== undefined) updates.is_featured = Boolean(is_featured);

  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  res.json({ category: data });
});

app.delete('/api/admin/categories/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete category.' });
  }
  res.status(204).send();
});

// Admin: Coupons management
app.get('/api/admin/coupons', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load coupons.' });
  }
  res.json({ coupons: data || [] });
});

app.post('/api/admin/coupons', authenticate, requireAdmin, async (req, res) => {
  const { code, discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit } = req.body;
  if (!code || !discount_percent) {
    return res.status(400).json({ error: 'Code and discount percent are required.' });
  }

  const { data, error } = await supabase
    .from('coupons')
    .insert({ code: code.toUpperCase(), discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create coupon.' });
  }
  res.status(201).json({ coupon: data });
});

app.patch('/api/admin/coupons/:code', authenticate, requireAdmin, async (req, res) => {
  const { discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit, is_active } = req.body;
  const { data, error } = await supabase
    .from('coupons')
    .update({ discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit, is_active })
    .eq('code', req.params.code.toUpperCase())
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Coupon not found.' });
  }
  res.json({ coupon: data });
});

app.delete('/api/admin/coupons/:code', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('coupons')
    .delete()
    .eq('code', req.params.code.toUpperCase());

  if (error) {
    return res.status(400).json({ error: 'Unable to delete coupon.' });
  }
  res.status(204).send();
});

// Public: validate a coupon code for checkout
app.get('/api/coupons/validate/:code', authenticate, async (req, res) => {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', req.params.code.toUpperCase())
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Coupon not found.' });
  }

  const now = new Date();
  const validFrom = data.valid_from ? new Date(data.valid_from) : null;
  const validUntil = data.valid_until ? new Date(data.valid_until) : null;

  if (!data.is_active) {
    return res.status(400).json({ error: 'This coupon is not active.' });
  }
  if (validFrom && now < validFrom) {
    return res.status(400).json({ error: 'This coupon is not yet valid.' });
  }
  if (validUntil && now > validUntil) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }

  res.json({
    code: data.code,
    discount_percent: data.discount_percent,
    min_order_amount: data.min_order_amount || 0,
    max_discount: data.max_discount || null,
    is_active: data.is_active,
  });
});

// Admin: Site settings
app.get('/api/admin/settings', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('key');

  if (error) {
    return res.status(500).json({ error: 'Unable to load settings.' });
  }
  res.json({ settings: data || [] });
});

app.patch('/api/admin/settings', authenticate, requireAdmin, async (req, res) => {
  const { settings } = req.body;
  if (!Array.isArray(settings)) {
    return res.status(400).json({ error: 'Settings must be an array.' });
  }

  const results = [];
  for (const setting of settings) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ key: setting.key, value: setting.value, type: setting.type || 'string' })
      .select()
      .single();
    if (!error && data) results.push(data);
  }
  res.json({ settings: results });
});

// Admin: Image upload (base64 data URL -> Supabase Storage)
app.post('/api/admin/upload', authenticate, requireAdmin, async (req, res) => {
  try {
    const url = await uploadImageBase64(req.body?.dataUrl);
    if (!url) {
      return res.status(400).json({ error: 'Provide a valid image data URL (jpeg/png/webp, max 4MB).' });
    }
    res.json({ url });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Admin: Brands management
app.get('/api/admin/brands', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .order('name');

  if (error) {
    return res.status(500).json({ error: 'Unable to load brands.' });
  }
  res.json({ brands: data || [] });
});

app.post('/api/admin/brands', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description, logo_url, is_active } = req.body;
  if (!name || !slug) {
    return res.status(400).json({ error: 'Name and slug are required.' });
  }

  const { data, error } = await supabase
    .from('brands')
    .insert({
      name: name.trim(),
      slug: String(slug).trim().toLowerCase().replace(/\s+/g, '-'),
      description: description || '',
      logo_url: logo_url || '',
      is_active: is_active !== false,
    })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create brand.' });
  }
  res.status(201).json({ brand: data });
});

app.patch('/api/admin/brands/:id', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description, logo_url, is_active } = req.body;
  const updates = {};
  if (name) updates.name = name.trim();
  if (slug) updates.slug = String(slug).trim().toLowerCase().replace(/\s+/g, '-');
  if (description !== undefined) updates.description = description;
  if (logo_url !== undefined) updates.logo_url = logo_url;
  if (typeof is_active === 'boolean') updates.is_active = is_active;

  const { data, error } = await supabase
    .from('brands')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Brand not found.' });
  }
  res.json({ brand: data });
});

app.delete('/api/admin/brands/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase.from('brands').delete().eq('id', req.params.id);
  if (error) {
    return res.status(400).json({ error: 'Unable to delete brand.' });
  }
  res.status(204).send();
});

// Admin: Reviews moderation
app.get('/api/admin/reviews', authenticate, requireAdmin, async (req, res) => {
  const status = req.query.status;
  let query = supabase
    .from('reviews')
    .select('*, laptops(name, brand)')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) {
    return res.status(500).json({ error: 'Unable to load reviews.' });
  }
  res.json({ reviews: data || [] });
});

app.patch('/api/admin/reviews/:id', authenticate, requireAdmin, async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid review status.' });
  }
  const { data, error } = await supabase
    .from('reviews')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Review not found.' });
  }
  res.json({ review: data });
});

app.delete('/api/admin/reviews/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase.from('reviews').delete().eq('id', req.params.id);
  if (error) {
    return res.status(400).json({ error: 'Unable to delete review.' });
  }
  res.status(204).send();
});

// Public: submit a review (pending moderation)
app.post('/api/reviews', authenticate, async (req, res) => {
  const { laptopId, rating, comment, variant, imageUrl } = req.body;
  const numericRating = Number(rating);
  if (!laptopId || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'A laptop and a rating between 1 and 5 are required.' });
  }
  if (typeof comment !== 'string' || comment.trim().length < 4) {
    return res.status(400).json({ error: 'Comment must be at least 4 characters.' });
  }

  const { data: laptop, error: laptopError } = await supabase
    .from('laptops')
    .select('id')
    .eq('id', laptopId)
    .maybeSingle();

  if (laptopError || !laptop) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }

  const { data: user, error: userError } = await supabase
    .from('users')
    .select('name')
    .eq('phone', req.user.phone)
    .maybeSingle();

  if (userError || !user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      laptop_id: laptopId,
      user_phone: req.user.phone,
      user_name: user.name,
      rating: numericRating,
      comment: comment.trim(),
      variant: variant || '',
      image_url: imageUrl || '',
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to submit review.' });
  }
  res.status(201).json({ review: data });
});

// Public: approved reviews for a laptop
app.get('/api/reviews/:laptopId', async (req, res) => {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, user_name, rating, comment, variant, image_url, created_at, helpful_count')
    .eq('laptop_id', req.params.laptopId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load reviews.' });
  }
  res.json({ reviews: data || [] });
});

// Admin: Inventory (low / out of stock)
app.get('/api/admin/inventory', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, stock, low_stock_threshold, availability_status')
    .order('stock', { ascending: true });

  if (error) {
    return res.status(500).json({ error: 'Unable to load inventory.' });
  }

  const items = (data || []).map((laptop) => {
    const threshold = Number(laptop.low_stock_threshold ?? 5);
    const stock = Number(laptop.stock ?? 0);
    let status = 'In Stock';
    if (stock === 0) status = 'Out of Stock';
    else if (stock <= threshold) status = 'Low Stock';
    return { ...laptop, threshold, status };
  });

  res.json({ items });
});

app.patch('/api/admin/inventory/:id', authenticate, requireAdmin, async (req, res) => {
  const { stock, low_stock_threshold } = req.body;
  const updates = {};
  if (stock !== undefined) {
    const numeric = Number(stock);
    if (!Number.isFinite(numeric) || numeric < 0) {
      return res.status(400).json({ error: 'Stock must be a non-negative number.' });
    }
    updates.stock = Math.round(numeric);
    updates.stock_updated_at = new Date().toISOString();
    updates.availability_status =
      numeric === 0 ? 'Out of Stock' : numeric <= Number(low_stock_threshold ?? 5) ? 'Low Stock' : 'In Stock';
  }
  if (low_stock_threshold !== undefined) {
    const numeric = Number(low_stock_threshold);
    if (!Number.isFinite(numeric) || numeric < 0) {
      return res.status(400).json({ error: 'Threshold must be a non-negative number.' });
    }
    updates.low_stock_threshold = Math.round(numeric);
  }

  const { data, error } = await supabase
    .from('laptops')
    .update(updates)
    .eq('id', req.params.id)
    .select('id, stock, low_stock_threshold, availability_status')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }
  res.json({ item: data });
});

// Customer: addresses (CRUD)
app.get('/api/addresses', authenticate, async (req, res) => {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_phone', req.user.phone)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load addresses.' });
  }
  res.json({ addresses: data || [] });
});

app.post('/api/addresses', authenticate, async (req, res) => {
  const { label, recipient, line1, line2, city, state, postal_code, country, phone, is_default } = req.body;
  if (!recipient || !line1 || !city || !state || !postal_code || !phone) {
    return res.status(400).json({ error: 'Address fields are incomplete.' });
  }

  try {
    if (is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_phone', req.user.phone);
    }
    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_phone: req.user.phone,
        label: label || 'Home',
        recipient,
        line1,
        line2: line2 || '',
        city,
        state,
        postal_code,
        country: country || 'India',
        phone,
        is_default: Boolean(is_default),
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: 'Unable to save address.' });
    }
    res.status(201).json({ address: data });
  } catch {
    res.status(500).json({ error: 'Unable to save address.' });
  }
});

app.patch('/api/addresses/:id', authenticate, async (req, res) => {
  const { label, recipient, line1, line2, city, state, postal_code, country, phone, is_default } = req.body;
  const updates = {};
  if (label !== undefined) updates.label = label;
  if (recipient !== undefined) updates.recipient = recipient;
  if (line1 !== undefined) updates.line1 = line1;
  if (line2 !== undefined) updates.line2 = line2;
  if (city !== undefined) updates.city = city;
  if (state !== undefined) updates.state = state;
  if (postal_code !== undefined) updates.postal_code = postal_code;
  if (country !== undefined) updates.country = country;
  if (phone !== undefined) updates.phone = phone;
  if (is_default !== undefined) updates.is_default = Boolean(is_default);

  if (updates.is_default) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_phone', req.user.phone).neq('id', req.params.id);
  }

  const { data, error } = await supabase
    .from('addresses')
    .update(updates)
    .eq('id', req.params.id)
    .eq('user_phone', req.user.phone)
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Address not found.' });
  }
  res.json({ address: data });
});

app.delete('/api/addresses/:id', authenticate, async (req, res) => {
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', req.params.id)
    .eq('user_phone', req.user.phone);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete address.' });
  }
  res.status(204).send();
});

// Customer: wishlist (per-user, backed by Supabase)
app.get('/api/wishlist', authenticate, async (req, res) => {
  const { data, error } = await supabase
    .from('wishlist_items')
    .select('laptop_id, created_at')
    .eq('user_phone', req.user.phone)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load wishlist.' });
  }
  res.json({ items: (data || []).map((row) => ({ laptop_id: row.laptop_id, created_at: row.created_at })) });
});

app.post('/api/wishlist/:laptopId', authenticate, async (req, res) => {
  const { error } = await supabase.from('wishlist_items').upsert(
    { user_phone: req.user.phone, laptop_id: req.params.laptopId },
    { onConflict: 'user_phone,laptop_id', ignoreDuplicates: true }
  );

  if (error) {
    return res.status(500).json({ error: 'Unable to update wishlist.' });
  }
  res.status(201).json({ added: true });
});

app.delete('/api/wishlist/:laptopId', authenticate, async (req, res) => {
  const { error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('user_phone', req.user.phone)
    .eq('laptop_id', req.params.laptopId);

  if (error) {
    return res.status(500).json({ error: 'Unable to update wishlist.' });
  }
  res.status(204).send();
});

// Customer: order status history (tracking timeline)
app.get('/api/orders/:phone/tracking/:orderId', authenticate, requirePhoneOwner, async (req, res) => {
  const { data: history, error } = await supabase
    .from('order_status_history')
    .select('status, note, created_at')
    .eq('order_id', req.params.orderId)
    .order('created_at', { ascending: true });

  if (error) {
    return res.status(500).json({ error: 'Unable to load tracking.' });
  }
  res.json({ history: history || [] });
});

// Admin: update order status and append tracking history
app.patch('/api/admin/orders/:id', authenticate, requireAdmin, async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', req.params.id)
    .select('id, phone, date, total, status')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  await supabase.from('order_status_history').insert({
    order_id: req.params.id,
    status,
    note: note || `Status updated to ${status}`,
  });

  res.json({ order: data });
});

app.use((error, req, res, _next) => {
  if (error?.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({ error: 'Origin is not allowed.' });
  }
  res.status(500).json({ error: 'Unexpected server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`ShopHub API running on http://localhost:${PORT}`);
});
