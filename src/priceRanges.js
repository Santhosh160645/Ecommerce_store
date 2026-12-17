export const ranges = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-2k', label: 'Under ₹2,000', min: 0, max: 2000 },
  { id: '2k-10k', label: '₹2,000 – ₹10,000', min: 2000, max: 10000 },
  { id: '10k-50k', label: '₹10,000 – ₹50,000', min: 10000, max: 50000 },
  { id: 'above-50k', label: 'Above ₹50,000', min: 50000, max: Infinity },
];

export const getPriceRange = (id) =>
  ranges.find((range) => range.id === id) ?? ranges[0];
