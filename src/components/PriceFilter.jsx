const ranges = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-100k', label: 'Under ₹1 lakh', min: 0, max: 100000 },
  { id: '100k-150k', label: '₹1–1.5 lakh', min: 100000, max: 150000 },
  { id: 'above-150k', label: 'Above ₹1.5 lakh', min: 150000, max: Infinity },
];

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

export const getPriceRange = (id) => ranges.find((range) => range.id === id) ?? ranges[0];
