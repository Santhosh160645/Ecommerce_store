import { ranges } from '../priceRanges';

export default function PriceFilter({ selected, onSelect }) {
  return (
    <div className="price-filter" aria-label="Filter laptops by price range">
      <span className="filter-label">Price range</span>
      {ranges.map((range) => (
        <button
          key={range.id}
          className={range.id === selected ? 'price-chip active' : 'price-chip'}
          onClick={() => onSelect(range.id)}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}

