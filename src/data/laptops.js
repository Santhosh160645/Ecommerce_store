// Placeholder image with the brand name on it. Later we replace these with real photos.
const pic = (brand) => `https://placehold.co/600x450/e8efee/0f6b6b?text=${brand}`;

const laptops = [
  { id: 1, brand: 'Dell', name: 'Inspiron 15', price: 45990, oldPrice: 54990, processor: 'Intel Core i5', ram: '16 GB', storage: '512 GB SSD', screen: '15.6"', rating: 4.3, use: 'Student', image: pic('Dell') },
  { id: 2, brand: 'HP', name: 'Pavilion 14', price: 52990, oldPrice: 61990, processor: 'Intel Core i5', ram: '16 GB', storage: '512 GB SSD', screen: '14"', rating: 4.4, use: 'Student', image: pic('HP') },
  { id: 3, brand: 'Lenovo', name: 'IdeaPad Slim 3', price: 38990, oldPrice: 47990, processor: 'AMD Ryzen 5', ram: '8 GB', storage: '512 GB SSD', screen: '15.6"', rating: 4.2, use: 'Student', image: pic('Lenovo') },
  { id: 4, brand: 'Asus', name: 'TUF Gaming F15', price: 69990, oldPrice: 82990, processor: 'Intel Core i7', ram: '16 GB', storage: '1 TB SSD', screen: '15.6"', rating: 4.5, use: 'Gaming', image: pic('Asus') },
  { id: 5, brand: 'Acer', name: 'Nitro 5', price: 74990, oldPrice: 89990, processor: 'AMD Ryzen 7', ram: '16 GB', storage: '1 TB SSD', screen: '15.6"', rating: 4.4, use: 'Gaming', image: pic('Acer') },
  { id: 6, brand: 'Apple', name: 'MacBook Air M2', price: 99990, oldPrice: 114900, processor: 'Apple M2', ram: '8 GB', storage: '256 GB SSD', screen: '13.6"', rating: 4.7, use: 'Creative', image: pic('Apple') },
  { id: 7, brand: 'Lenovo', name: 'ThinkPad E14', price: 64990, oldPrice: 76990, processor: 'Intel Core i5', ram: '16 GB', storage: '512 GB SSD', screen: '14"', rating: 4.3, use: 'Business', image: pic('ThinkPad') },
  { id: 8, brand: 'HP', name: 'EliteBook 840', price: 89990, oldPrice: 104990, processor: 'Intel Core i7', ram: '16 GB', storage: '512 GB SSD', screen: '14"', rating: 4.5, use: 'Business', image: pic('EliteBook') },
];

export default laptops;