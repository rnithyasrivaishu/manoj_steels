import cementImg from '../assets/cement.jpg';
import tmtBarImg from '../assets/tmt_bar.jpg';
import tmtBarProductImg from '../assets/tmt_bar.png';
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
    name: 'Cement',
    brand: 'PR',
    price: 450,
    image: '',
    category: 'Cement',
    stock: 500,
    sold: 1200,
    description: '',
    isFeatured: true
  },
  {
    id: 'p2',
    name: 'Cement',
    brand: 'PR',
    price: 450,
    image: '',
    category: 'Cement',
    stock: 500,
    sold: 1200,
    description: '',
    isFeatured: true
  },
  {
    id: 'p3',
    name: 'TATA Tiscon SD 12mm',
    brand: 'TATA',
    price: 680,
    image: tmtBarImg,
    category: 'TMT Bar',
    stock: 300,
    sold: 850,
    description: 'Tata Tiscon Super Ductile (SD) Rebars are the new standard in earthquake resistant construction.',
    isFeatured: true
  },
  {
    id: 'p4', name: 'TMT Bar 6mm', brand: 'TATA Tiscon', price: 660, image: tmtBarProductImg, category: 'TMT Bars', stock: 500, sold: 0, description: '6mm TMT Bar', isFeatured: true },
  { id: 'p5', name: 'TMT Bar 7mm', brand: 'TATA Tiscon', price: 670, image: tmtBarProductImg, category: 'TMT Bars', stock: 500, sold: 0, description: '7mm TMT Bar', isFeatured: true },
  { id: 'p6', name: 'TMT Bar 8mm', brand: 'TATA Tiscon', price: 680, image: tmtBarProductImg, category: 'TMT Bars', stock: 500, sold: 0, description: '8mm TMT Bar', isFeatured: true },
  { id: 'p7', name: 'TMT Bar 9mm', brand: 'TATA Tiscon', price: 690, image: tmtBarProductImg, category: 'TMT Bars', stock: 500, sold: 0, description: '9mm TMT Bar', isFeatured: true },
  { id: 'p8', name: 'TMT Bar 10mm', brand: 'TATA Tiscon', price: 700, image: tmtBarProductImg, category: 'TMT Bars', stock: 500, sold: 0, description: '10mm TMT Bar', isFeatured: true }
];



