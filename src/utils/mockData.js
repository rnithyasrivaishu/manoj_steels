import cementImg from '../assets/cement.jpg';
import tmtBarImg from '../assets/tmt_bar.jpg';
import kadappaSlabImg from '../assets/kadappa_slab.jpg';
import buildingBlocksImg from '../assets/building_blocks.jpg';
import tarpaulinImg from '../assets/tarpaulin.jpg';
import bricksImg from '../assets/bricks.jpg';
import blueMetalImg from '../assets/blue_metal.jpg';
import otherItemsImg from '../assets/other_items.jpg';
import laundryStoneImg from '../assets/laundry_stone.jpg';
import cementProductsImg from '../assets/cement_products.jpeg';
import waterTankImg from '../assets/water_tank.jpg';

export const CATEGORIES = [
  { id: '1', name: 'Cement', image: cementImg, count: 45 },
  { id: '2', name: 'TMT Bar', image: tmtBarImg, count: 32 },
  { id: '3', name: 'Kadapa Slab', image: kadappaSlabImg, count: 28 },
  { id: '4', name: 'Building Blocks', image: buildingBlocksImg, count: 54 },
  { id: '5', name: 'Tarpaulin', image: tarpaulinImg, count: 18 },
  { id: '6', name: 'Cement Products', image: cementProductsImg, count: 24 },
  { id: '7', name: 'Laundry Stone', image: laundryStoneImg, count: 12 },
  { id: '8', name: 'Blue Metal', image: blueMetalImg, count: 40 },
  { id: '9', name: 'Water Tank', image: waterTankImg, count: 15 },
  { id: '10', name: 'Other Items', image: otherItemsImg, count: 120 }
];

export const BRANDS = [
  { id: 'b1', name: 'UltraTech', image: 'https://logos-world.net/wp-content/uploads/2023/02/UltraTech-Cement-Logo.png', categoryId: '1' },
  { id: 'b2', name: 'ACC', image: 'https://logos-world.net/wp-content/uploads/2023/02/ACC-Logo.png', categoryId: '1' },
  { id: 'b3', name: 'Ramco', image: 'https://logos-world.net/wp-content/uploads/2023/02/Ramco-Logo.png', categoryId: '1' },
  { id: 'b4', name: 'Ambuja', image: 'https://logos-world.net/wp-content/uploads/2023/02/Ambuja-Cement-Logo.png', categoryId: '1' },
  { id: 'b5', name: 'Dalmia', image: 'https://logos-world.net/wp-content/uploads/2023/02/Dalmia-Bharat-Logo.png', categoryId: '1' }
];

export const PRODUCTS = [
  {
    id: 'p1',
    name: 'UltraTech Premium Cement',
    brand: 'UltraTech',
    price: 450,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
    category: 'Cement',
    stock: 500,
    sold: 1200,
    description: 'UltraTech Premium is a concrete special cement, produced in UltraTech’s state-of-the-art manufacturing facilities.',
    isFeatured: true
  },
  {
    id: 'p2',
    name: 'TATA Tiscon SD 12mm',
    brand: 'TATA',
    price: 680,
    image: 'data:image/jpeg;base64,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',
    category: 'TMT Bar',
    stock: 300,
    sold: 850,
    description: 'Tata Tiscon Super Ductile (SD) Rebars are the new standard in earthquake resistant construction.',
    isFeatured: true
  },
  {
    id: 'p3',
    name: 'ACC Gold Water Shield',
    brand: 'ACC',
    price: 480,
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop',
    category: 'Cement',
    stock: 250,
    sold: 600,
    description: 'ACC Gold Water Shield is India’s first water-repellent cement.',
    isFeatured: false
  }
];
