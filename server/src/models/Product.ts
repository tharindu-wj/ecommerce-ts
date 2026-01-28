import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    description: string;
    priceCents: number;
    sku: string;
    stockQuantity: number;
    images: string[];
    sizes: string[];
    isActive: boolean;
    categoryId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        name: { type: String, required: true },
        description: { type: String, required: true },
        priceCents: { type: Number, required: true },
        sku: { type: String, required: true, unique: true },
        stockQuantity: { type: Number, required: true, default: 0 },
        images: { type: [String], default: [] },
        sizes: { type: [String], default: ['XS', 'S', 'M', 'L', 'XL'] },
        isActive: { type: Boolean, default: true },
        categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    },
    { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
