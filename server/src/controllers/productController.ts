import { Request, Response } from 'express';
import { Product, Category } from '../models';
import mongoose from 'mongoose';

export const getProducts = async (req: Request, res: Response) => {
    try {
        const {
            page = 1,
            limit = 12,
            search,
            category,
            sort,
            minPrice,
            maxPrice
        } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;

        // Build filter query
        const filter: Record<string, unknown> = { isActive: true };

        if (search) {
            filter.$or = [
                { name: { $regex: String(search), $options: 'i' } },
                { description: { $regex: String(search), $options: 'i' } },
            ];
        }

        if (category) {
            const cat = await Category.findOne({ slug: String(category) });
            if (cat) {
                filter.categoryId = cat._id;
            }
        }

        if (minPrice || maxPrice) {
            filter.priceCents = {};
            if (minPrice) (filter.priceCents as Record<string, number>).$gte = Number(minPrice);
            if (maxPrice) (filter.priceCents as Record<string, number>).$lte = Number(maxPrice);
        }

        // Build sort
        let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
        if (sort === 'price_asc') sortOptions = { priceCents: 1 };
        if (sort === 'price_desc') sortOptions = { priceCents: -1 };

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate('categoryId')
                .skip(skip)
                .limit(limitNumber)
                .sort(sortOptions),
            Product.countDocuments(filter),
        ]);

        // Transform to match expected format
        const transformedProducts = products.map(p => ({
            id: p._id,
            name: p.name,
            description: p.description,
            priceCents: p.priceCents,
            sku: p.sku,
            stockQuantity: p.stockQuantity,
            images: p.images,
            sizes: p.sizes,
            isActive: p.isActive,
            category: p.categoryId,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
        }));

        res.json({
            data: transformedProducts,
            pagination: {
                total,
                page: pageNumber,
                pages: Math.ceil(total / limitNumber),
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getProductBySlugOrId = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validate ObjectId
        if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = await Product.findById(id).populate('categoryId');

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({
            id: product._id,
            name: product.name,
            description: product.description,
            priceCents: product.priceCents,
            sku: product.sku,
            stockQuantity: product.stockQuantity,
            images: product.images,
            sizes: product.sizes,
            isActive: product.isActive,
            category: product.categoryId,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getCategories = async (req: Request, res: Response) => {
    try {
        const categories = await Category.find({ isActive: true });

        const transformedCategories = categories.map(c => ({
            id: c._id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            isActive: c.isActive,
        }));

        res.json(transformedCategories);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
