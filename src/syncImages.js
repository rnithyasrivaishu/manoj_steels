import { PRODUCTS } from './utils/mockData';

const syncImages = () => {
  const saved = localStorage.getItem('manoj_products');
  if (saved) {
    let parsed = JSON.parse(saved);
    parsed = parsed.map(p => {
      const mockProd = PRODUCTS.find(mp => mp.id === p.id);
      if (mockProd) {
        return { ...p, image: mockProd.image };
      }
      return p;
    });
    localStorage.setItem('manoj_products', JSON.stringify(parsed));
  }
};
syncImages();
