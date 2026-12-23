const MONTHS = {
  january: 'January', february: 'February', march: 'March', april: 'April',
  may: 'May', june: 'June', july: 'July', august: 'August', september: 'September',
  october: 'October', november: 'November', december: 'December',
};

const MONTH_PATTERN = Object.keys(MONTHS).join('|');
const DAY_PATTERN = 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday';

function firstText(...values) {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return '';
}

function pushRow(rows, label, value) {
  const text = firstText(value);
  if (text) rows.push({ label, value: text });
}

function formatCategory(value) {
  return firstText(value)
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatCategoryLabel(value) {
  const category = formatCategory(value);
  if (!category) return 'Product';
  return category
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getProductImages(product) {
  const raw = Array.isArray(product?.images) ? product.images : [];
  const images = raw
    .map((image) => {
      if (typeof image === 'string') return image.trim();
      if (!image) return '';
      return firstText(image.url, image.imageUrl, image.image_url, image.src);
    })
    .filter(Boolean);

  if (images.length) return [...new Set(images)];

  const single = firstText(product?.imageUrl, product?.image, product?.thumbnail);
  return single ? [single] : [];
}

export function getDiscount(product) {
  const price = Number(product?.price);
  const oldPrice = Number(product?.oldPrice ?? product?.old_price);
  const declared = Number(product?.discountPercentage ?? 0);

  if (Number.isFinite(oldPrice) && oldPrice > price && price > 0) {
    return Math.round(((oldPrice - price) / oldPrice) * 100);
  }
  if (Number.isFinite(declared) && declared > 0 && declared < 100) return Math.round(declared);
  return 0;
}

export function getStock(product) {
  const stock = Number(product?.stock ?? 0);
  if (!Number.isFinite(stock) || stock <= 0) {
    return { stock: 0, inStock: false, low: false, label: 'Out of stock' };
  }
  const low = stock <= 5;
  return {
    stock,
    inStock: true,
    low,
    label: low ? `Only ${stock} left in stock` : 'In stock',
  };
}

function formatDimensions(dimensions) {
  if (!dimensions) return '';
  if (typeof dimensions === 'string') return dimensions.trim();
  if (typeof dimensions !== 'object') return '';

  const width = dimensions.width ?? dimensions.Width ?? dimensions.x;
  const height = dimensions.height ?? dimensions.Height ?? dimensions.y;
  const depth = dimensions.depth ?? dimensions.Depth ?? dimensions.z;

  if ([width, height, depth].every((value) => value !== undefined && value !== null && value !== '')) {
    return `${width} × ${height} × ${depth}`;
  }
  return Object.values(dimensions).filter((value) => value !== undefined && value !== null && value !== '').join(' × ');
}

export function getSpecs(product) {
  const category = formatCategory(product?.category || product?.use).toLowerCase();
  const isLaptop = /laptop|computer|gaming|business|student|creative/.test(category);
  const isPhone = /phone|smartphone|mobile|iphone|android/.test(category);
  const isAudio = /audio|headphone|earbud|headset|speaker/.test(category);

  const hardware = [];
  const details = [];

  if (isLaptop) {
    pushRow(hardware, 'Processor', product?.processor);
    pushRow(hardware, 'RAM', product?.ram);
    pushRow(hardware, 'Storage', product?.storage);
    pushRow(hardware, 'Graphics', product?.graphics);
    pushRow(hardware, 'Display', product?.screen || product?.display);
    pushRow(hardware, 'Battery', product?.battery);
    pushRow(hardware, 'Operating System', product?.os);
    pushRow(details, 'Item weight', product?.weight);
  } else if (isPhone) {
    pushRow(hardware, 'Display', product?.display || product?.screen);
    pushRow(hardware, 'Processor', product?.processor);
    pushRow(hardware, 'RAM', product?.ram);
    pushRow(hardware, 'Storage', product?.storage);
    pushRow(hardware, 'Camera', product?.camera);
    pushRow(hardware, 'Battery', product?.battery);
    pushRow(hardware, 'Operating System', product?.os);
    pushRow(details, 'Item weight', product?.weight);
  } else if (isAudio) {
    pushRow(hardware, 'Type', product?.type || product?.audioType);
    pushRow(hardware, 'Connectivity', product?.connectivity);
    pushRow(hardware, 'Battery', product?.battery);
    pushRow(hardware, 'Driver Size', product?.driverSize);
    pushRow(hardware, 'Audio Features', product?.audioFeatures);
    pushRow(details, 'Item weight', product?.weight);
  }

  if (hardware.length) return { hardware: true, rows: hardware };

  pushRow(details, 'Brand', product?.brand);
  pushRow(details, 'Category', formatCategoryLabel(product?.category || product?.use));
  pushRow(details, 'SKU', product?.sku);
  pushRow(details, 'Dimensions', formatDimensions(product?.dimensions));
  pushRow(details, 'Warranty', product?.warrantyInformation);
  pushRow(details, 'Shipping', product?.shippingInformation);
  pushRow(details, 'Return policy', product?.returnPolicy);
  pushRow(details, 'Availability', product?.availabilityStatus);
  return { hardware: false, rows: details };
}

export function getHighlights(product) {
  const specs = getSpecs(product);
  const icons = {
    Processor: '⚡',
    RAM: '💾',
    Storage: '💽',
    Graphics: '🎮',
    Display: '🖥️',
    Battery: '🔋',
    'Operating System': '💻',
    Weight: '⚖️',
    Camera: '📷',
    Type: '🔊',
    Connectivity: '📶',
    'Driver Size': '🎚️',
    'Audio Features': '✨',
    Brand: '🏷️',
    Category: '🏷️',
    SKU: '🔖',
    Dimensions: '📐',
    Warranty: '🛡️',
    Shipping: '🚚',
    'Return policy': '🔁',
    Availability: '📦',
  };

  return specs.rows.slice(0, 4).map((row) => ({
    ...row,
    icon: icons[row.label] || '✦',
  }));
}

export function cleanDeliveryText(value) {
  let text = firstText(value);
  if (!text) return '';

  text = text
    .replace(new RegExp(`\\b(?:${DAY_PATTERN})\\s*,?\\s*\\d{1,2}\\s+(?:${MONTH_PATTERN})\\b`, 'gi'), '')
    .replace(new RegExp(`\\b\\d{1,2}\\s+(?:${MONTH_PATTERN})\\b`, 'gi'), '')
    .replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, '')
    .replace(/\b(?:Tomorrow|Today)\s+(?:at\s+)?\d{1,2}\s?(?:am|pm)\s*(?:-|–|to)\s*\d{1,2}\s?(?:am|pm)\b/gi, '')
    .replace(/\b\d{1,2}\s?(?:am|pm)\s*(?:-|–|to)\s*\d{1,2}\s?(?:am|pm)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text || /^delivery(?:\s*(?:date|time))?$/i.test(text)) return '';
  return text;
}

export function getDeliverySummary(product) {
  const stock = getStock(product);
  const shipping = cleanDeliveryText(product?.shippingInformation);
  const faster = firstText(product?.fastDelivery, product?.fastestDelivery, product?.expeditedShipping);

  return {
    availability: stock.inStock ? 'In stock and ready to order.' : 'Currently unavailable.',
    standard: shipping || 'Standard delivery timing is confirmed at checkout.',
    faster: faster ? `Faster delivery: ${faster}` : '',
    note: 'Enter your PIN code at checkout to confirm serviceability and the estimated delivery date.',
  };
}

export function normalizeReview(review) {
  if (!review) return null;
  const rating = Number(review.rating);
  const comment = String(review.comment || '').trim();
  if (!Number.isFinite(rating) || rating < 1 || rating > 5 || !comment) return null;

  const date = firstText(review.date, review.created_at, review.reviewDate);
  const name = firstText(review.reviewerName, review.user_name, review.name) || 'Customer';
  const id = review.id != null ? String(review.id) : `${name}-${rating}-${date || 'unknown'}-${comment.slice(0, 40)}`;

  return {
    id,
    rating,
    comment,
    name,
    date: date && !Number.isNaN(Date.parse(date)) ? new Date(date).toISOString() : '',
    variant: firstText(review.variant),
    imageUrl: firstText(review.imageUrl, review.image_url),
    verified: review.verified === true || review.isVerified === true,
    local: review.source === 'local',
  };
}

export function dedupeReviews(reviews) {
  const map = new Map();
  for (const review of reviews) {
    const normalized = normalizeReview(review);
    if (!normalized) continue;
    if (!map.has(normalized.id)) map.set(normalized.id, normalized);
  }
  return [...map.values()];
}

export function getReviewStats(reviews) {
  const count = reviews.length;
  const average = count
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / count
    : 0;

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const countForStar = reviews.filter((review) => Math.round(review.rating) === star).length;
    return {
      star,
      count: countForStar,
      percent: count ? Math.round((countForStar / count) * 100) : 0,
    };
  });

  return { average, count, distribution };
}

export function sortReviews(reviews, mode = 'recent') {
  const copy = [...reviews];
  const time = (review) => {
    const parsed = Date.parse(review.date);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  if (mode === 'highest') {
    copy.sort((a, b) => b.rating - a.rating || time(b) - time(a));
  } else {
    copy.sort((a, b) => time(b) - time(a));
  }
  return copy;
}