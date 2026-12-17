import { ranges } from '../priceRanges';
import { formatCategoryLabel } from '../api';
import StarRating from './StarRating';

const RATING_OPTIONS = [
  { value: 0, label: 'All ratings' },
  { value: 4, label: '& Up' },
  { value: 3, label: '& Up' },
];

export default function DashboardFilters({
  categories,
  selectedCategory,
  onCategory,
  selectedPrice,
  onPrice,
  minRating = 0,
  onMinRating,
  dealsOnly = false,
  onDealsOnly,
  onClear,
  className,
  onClose,
}) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onCategory('All');
      onPrice('all');
      onDealsOnly?.(false);
      onMinRating?.(0);
    }
  };

  return (
    <aside className={`filter-sidebar ${className || ''}`} aria-label="Product filters">
      <div className="filter-head">
        <strong>Filters</strong>
        <div className="filter-head-actions">
          <button type="button" onClick={handleClear}>
            Clear all
          </button>
          {onClose && (
            <button type="button" className="filter-close-btn" onClick={onClose} aria-label="Close filters">
              ✕
            </button>
          )}
        </div>
      </div>

      {onDealsOnly && (
        <div className="filter-group">
          <span>Deals & Discounts</span>
          <button
            type="button"
            className={`filter-option ${dealsOnly ? 'active' : ''}`}
            onClick={() => onDealsOnly((prev) => !prev)}
          >
            Today’s Deals (12%+ off)
          </button>
        </div>
      )}

      {onMinRating && (
        <div className="filter-group">
          <span>Customer Review</span>
          {RATING_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`filter-option amz-rating-filter ${minRating === opt.value ? 'active' : ''}`}
              onClick={() => onMinRating(opt.value)}
            >
              {opt.value > 0 ? (
                <>
                  <StarRating rating={opt.value} size={14} /> <span>{opt.label}</span>
                </>
              ) : (
                <span>{opt.label}</span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="filter-group">
        <span>Department</span>
        {['All', ...categories].map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-option ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onCategory(category)}
          >
            {category === 'All' ? 'All Departments' : formatCategoryLabel(category)}
          </button>
        ))}
      </div>

      <div className="filter-group">
        <span>Price</span>
        {ranges.map((range) => (
          <button
            key={range.id}
            type="button"
            className={`filter-option ${selectedPrice === range.id ? 'active' : ''}`}
            onClick={() => onPrice(range.id)}
          >
            {range.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
