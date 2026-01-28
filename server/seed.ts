import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { Category, Product, AdminUser } from './src/models';

const MONGO_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/ecommerce';

async function seed() {
    console.log('Seeding database...');

    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await Category.deleteMany({});
        await Product.deleteMany({});
        await AdminUser.deleteMany({});

        // Create Admin User
        const admin = await AdminUser.create({
            email: 'admin@example.com',
            passwordHash: '$2b$10$placeholder_hash_for_dev', // placeholder
        });
        console.log('Admin user created:', admin.email);

        // Create Categories
        const tops = await Category.create({
            name: 'Tops',
            slug: 'tops',
            description: 'Shirts, tees, and more',
            isActive: true,
        });

        const bottoms = await Category.create({
            name: 'Bottoms',
            slug: 'bottoms',
            description: 'Pants, shorts, and skirts',
            isActive: true,
        });

        const accessories = await Category.create({
            name: 'Accessories',
            slug: 'accessories',
            description: 'Bags, hats, and accessories',
            isActive: true,
        });

        console.log('Categories created:', [tops.name, bottoms.name, accessories.name]);

        // Create Products
        const products = await Product.create([
            {
                name: 'Relaxed Oxford Shirt',
                description: 'A classic oxford shirt with a relaxed fit. Perfect for everyday wear.',
                priceCents: 8900,
                sku: 'TOPS-OXFORD-001',
                stockQuantity: 50,
                images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800'],
                sizes: ['XS', 'S', 'M', 'L', 'XL'],
                categoryId: tops._id,
                isActive: true,
            },
            {
                name: 'Rib Tank - Black',
                description: 'A minimalist ribbed tank top in classic black.',
                priceCents: 4500,
                sku: 'TOPS-TANK-001',
                stockQuantity: 100,
                images: ['https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800'],
                sizes: ['XS', 'S', 'M', 'L'],
                categoryId: tops._id,
                isActive: true,
            },
            {
                name: 'High-Rise Straight Jeans',
                description: 'Classic high-rise straight leg jeans in medium wash.',
                priceCents: 12900,
                sku: 'BTMS-JEANS-001',
                stockQuantity: 30,
                images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800'],
                sizes: ['24', '26', '28', '30', '32'],
                categoryId: bottoms._id,
                isActive: true,
            },
            {
                name: 'Canvas Tote Bag',
                description: 'Sturdy canvas tote bag for everyday use.',
                priceCents: 5900,
                sku: 'ACC-TOTE-001',
                stockQuantity: 75,
                images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=800'],
                sizes: ['One Size'],
                categoryId: accessories._id,
                isActive: true,
            },
        ]);

        console.log('Products created:', products.length);

        console.log('Seeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
