import LaptopCard from './LaptopCard';

export default function LaptopGrid({ laptops, onAdd, brand = 'All', priceRange }) {
  // Keep only the laptops of the chosen brand ("All" keeps everything).
  const brandMatches = brand === 'All'
    ? laptops
    : laptops.filter((laptop) => laptop.brand === brand);
  const shown = priceRange
    ? brandMatches.filter((laptop) => laptop.price >= priceRange.min && laptop.price < priceRange.max)
    : brandMatches;

  return (
    <section id="laptops">
      <h2>
        {brand === 'All' ? 'Trending laptops' : `${brand} laptops`} ({shown.length})
      </h2>
      <div className="grid">
        {shown.map((laptop) => (
          <LaptopCard key={laptop.id} laptop={laptop} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}