require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { slugify } = require('../controllers/categoryController');

const categoriesData = [
  {
    name: 'Kurtas',
    description: 'Everyday and festive kurtas in breathable fabrics.',
    image: 'https://picsum.photos/seed/ordni-kurtas/800/600',
    featured: true,
  },
  {
    name: 'Sarees',
    description: 'Handpicked sarees for weddings and celebrations.',
    image: 'https://picsum.photos/seed/ordni-sarees/800/600',
    featured: true,
  },
  {
    name: 'Suit Sets',
    description: 'Co-ord suit sets for a polished ethnic look.',
    image: 'https://picsum.photos/seed/ordni-suits/800/600',
    featured: true,
  },
  {
    name: 'Dresses',
    description: 'Fusion dresses for the modern wardrobe.',
    image: 'https://picsum.photos/seed/ordni-dresses/800/600',
    featured: false,
  },
  {
    name: 'Bottoms',
    description: 'Palazzos, salwars and pants to pair with your kurta.',
    image: 'https://picsum.photos/seed/ordni-bottoms/800/600',
    featured: false,
  },
];

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const productNames = {
  Kurtas: [
    'Rani Pink Embroidered Kurta',
    'Golden Thread Work Straight Kurta',
    'Mustard Chikankari Kurta',
    'Ivory Floral Print Kurta',
    'Magenta Bandhani Kurta',
    'Emerald Zari Border Kurta',
  ],
  Sarees: [
    'Ordni Signature Banarasi Silk Saree',
    'Crimson Georgette Saree',
    'Gold Zari Border Chiffon Saree',
    'Rani Pink Organza Saree',
    'Mustard Tussar Silk Saree',
    'Blush Sequinned Party Saree',
  ],
  'Suit Sets': [
    'Ridi Sidi Anarkali Suit Set',
    'Golden Embroidered Palazzo Suit',
    'Rani Pink Sharara Suit Set',
    'Ivory Zari Work Suit Set',
    'Magenta Layered Suit Set',
    'Mustard Printed Straight Suit',
  ],
  Dresses: [
    'Fusion Wrap Maxi Dress',
    'Pink Floral A-Line Dress',
    'Gold Foil Print Shift Dress',
    'Crimson Tiered Maxi Dress',
  ],
  Bottoms: [
    'Ivory Cotton Palazzo',
    'Rani Pink Sharara Pants',
    'Gold Striped Dhoti Pants',
    'Classic Straight Salwar',
  ],
};

const fabrics = ['Pure Cotton', 'Chanderi Silk', 'Georgette', 'Banarasi Silk', 'Rayon', 'Chiffon'];
const works = ['Zari Embroidery', 'Chikankari', 'Bandhani Print', 'Sequin Work', 'Block Print', 'Thread Work'];
const colors = ['Rani Pink', 'Gold', 'Ivory', 'Mustard', 'Magenta', 'Emerald'];

const buildVariants = () =>
  sizes.map((size) => ({ size, stock: Math.floor(Math.random() * 20) + 5 }));

const run = async () => {
  await connectDB();

  const destroy = process.argv.includes('--destroy');

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
  ]);

  if (destroy) {
    console.log('Data destroyed.');
    process.exit(0);
  }

  await User.create({
    name: 'Ordni Admin',
    email: 'admin@ordni.com',
    password: 'Admin@123',
    role: 'admin',
  });

  await User.create({
    name: 'Demo Customer',
    email: 'customer@ordni.com',
    password: 'Customer@123',
    role: 'customer',
  });

  const categories = await Category.insertMany(
    categoriesData.map((c) => ({ ...c, slug: slugify(c.name) }))
  );

  const products = [];
  categories.forEach((category, catIdx) => {
    const names = productNames[category.name] || [];
    names.forEach((name, idx) => {
      const price = 999 + ((catIdx * 7 + idx * 13) % 20) * 100;
      const mrp = price + 500 + ((idx * 3) % 5) * 100;
      products.push({
        name,
        slug: slugify(`${name}-${catIdx}-${idx}`),
        description: `${name} crafted from ${fabrics[idx % fabrics.length]} with beautiful ${works[idx % works.length]}. A part of the Ordni by Ridi Sidi collection, designed for comfort and elegance.`,
        category: category._id,
        price,
        mrp,
        images: [
          `https://picsum.photos/seed/ordni-${catIdx}-${idx}-a/700/900`,
          `https://picsum.photos/seed/ordni-${catIdx}-${idx}-b/700/900`,
        ],
        colors: [colors[idx % colors.length], colors[(idx + 1) % colors.length]],
        fabric: fabrics[idx % fabrics.length],
        work: works[idx % works.length],
        variants: buildVariants(),
        tags: [category.name.toLowerCase(), 'ethnic wear', 'ordni'],
        isFeatured: idx % 3 === 0,
        isNewArrival: idx % 4 === 0,
      });
    });
  });

  await Product.insertMany(products);

  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
  console.log('Admin login: admin@ordni.com / Admin@123');
  console.log('Customer login: customer@ordni.com / Customer@123');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
