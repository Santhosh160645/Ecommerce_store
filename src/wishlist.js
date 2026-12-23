import { addToWishlist, fetchWishlist, removeFromWishlist } from './api';

const GUEST_KEY = 'shophub_wishlist';

function readGuest() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuest(items) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeWishlist(cloud, guest) {
  const map = new Map();
  [...guest, ...cloud].forEach((item) => {
    if (item && item.id != null) map.set(String(item.id), item);
  });
  return [...map.values()];
}

export async function loadWishlist(user, products = [], persist = true) {
  let cloud = [];

  if (user) {
    try {
      const data = await fetchWishlist();
      cloud = (data.items || [])
        .map((item) => {
          if (item && item.name) return item;
          const id = item?.id ?? item?.laptop_id;
          return products.find((product) => String(product.id) === String(id)) || null;
        })
        .filter(Boolean);
    } catch {
      cloud = [];
    }
  }

  const merged = mergeWishlist(cloud, readGuest());
  if (persist) writeGuest(merged);
  return merged;
}

export async function addWishlistItem(product, user, currentList = readGuest(), onSyncError) {
  const next = [product, ...currentList.filter((item) => item.id !== product.id)].slice(0, 100);
  writeGuest(next);

  let synced = true;
  if (user) {
    try {
      await addToWishlist(product.id);
    } catch (error) {
      synced = false;
      onSyncError?.(error);
    }
  }

  return { items: next, synced };
}

export async function removeWishlistItem(productId, user, currentList = readGuest(), onSyncError) {
  const next = currentList.filter((item) => item.id !== productId);
  writeGuest(next);

  let synced = true;
  if (user) {
    try {
      await removeFromWishlist(productId);
    } catch (error) {
      synced = false;
      onSyncError?.(error);
    }
  }

  return { items: next, synced };
}