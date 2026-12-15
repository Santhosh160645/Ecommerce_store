export default function BrandBar({ laptops, selected, onSelect }) {
  const brands = ['All', ...new Set(laptops.map((laptop) => laptop.brand))];

  return (
    <div className="brand-bar">
      {brands.map((brand) => (
        <button
          key={brand}
          className={brand === selected ? 'brand-chip active' : 'brand-chip'}
          onClick={() => onSelect(brand)}
        >
          {brand}
        </button>
      ))}
    </div>
  );
}