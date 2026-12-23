import { useEffect, useState } from 'react';
import LaptopCard from './LaptopCard';
import { formatCategoryLabel } from '../api';

const PAGE_SIZE = 24;

export default function LaptopGrid({
  laptops,
  onAdd,
  onBuyNow,
  category = 'All',
  dealsOnly = false,
  sortBy = 'featured',
  onSortChange,
  searchQuery = '',
  title,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, dealsOnly, sortBy, searchQuery, laptops.length, title]);

  const heading = title && !dealsOnly
    ? title
    : dealsOnly
      ? "Today's Deals"
      : category === 'All'
        ? 'Results'
        : formatCategoryLabel(category);

  const visibleLaptops = laptops.slice(0, visibleCount);
  const remaining = laptops.length - visibleLaptops.length;

  return (
    <section id="laptops">
      <div className="grid-header amz-results-bar">
        <div>
          <h2>{heading}</h2>
          <p className="amz-results-count">
            {laptops.length === 0
              ? '0 results'
              : `1–${visibleLaptops.length} of ${laptops.length} results`}
            {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
          </p>
        </div>
        {onSortChange && (
          <label className="sort-control">
            <span>Sort by:</span>
            <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Avg. Customer Review</option>
              <option value="discount-desc">Discount: High to Low</option>
            </select>
          </label>
        )}
      </div>

      {laptops.length === 0 && (
        <div className="no-results">
          <strong>No results found</strong>
          <span>
            {searchQuery.trim()
              ? `No product matches "${searchQuery.trim()}". Try checking your spelling or using more general terms.`
              : 'No products match the selected filters.'}
          </span>
        </div>
      )}

      <div className="grid">
        {visibleLaptops.map((laptop) => (
          <LaptopCard key={laptop.id} laptop={laptop} onAdd={onAdd} onBuyNow={onBuyNow} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="amz-load-more-wrap">
          <button
            type="button"
            className="amz-btn-secondary"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          >
            Show more results ({remaining} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
