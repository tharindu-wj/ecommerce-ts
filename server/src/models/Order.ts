import mongoose, { Schema, Document, Types } from 'mongoose';

export type OrderStatus =
    | 'PENDING_PAYMENT'
    | 'PAID'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'REFUNDED';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface IOrderItem {
    productId?: Types.ObjectId;
    productNameSnapshot: string;
    skuSnapshot: string;
    priceCentsSnapshot: number;
    quantity: number;
}

export interface IOrder extends Document {
    orderNumber: string;
    customerEmail: string;
    customerName: string;
    shippingAddress: Record<string, unknown>;
    subtotalCents: number;
    shippingCents: number;
    taxCents: number;
    totalCents: number;
    currency: string;
    paymentStatus: PaymentStatus;
    status: OrderStatus;
    stripeSessionId?: string;
    trackingNumber?: string;
    carrier?: string;
    items: IOrderItem[];
    createdAt: Date;
    updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
    {
        productId: { type: Schema.Types.ObjectId, ref: 'Product' },
        productNameSnapshot: { type: String, required: true },
        skuSnapshot: { type: String, required: true },
        priceCentsSnapshot: { type: Number, required: true },
        quantity: { type: Number, required: true },
    },
    { _id: false }
);

const OrderSchema = new Schema<IOrder>(
    {
        orderNumber: { type: String, required: true, unique: true },
        customerEmail: { type: String, required: true },
        customerName: { type: String, required: true },
        shippingAddress: { type: Schema.Types.Mixed, required: true },
        subtotalCents: { type: Number, required: true },
        shippingCents: { type: Number, required: true },
        taxCents: { type: Number, required: true },
        totalCents: { type: Number, required: true },
        currency: { type: String, default: 'AUD' },
        paymentStatus: {
            type: String,
            enum: ['UNPAID', 'PAID', 'REFUNDED'],
            default: 'UNPAID'
        },
        status: {
            type: String,
            enum: ['PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'],
            default: 'PENDING_PAYMENT'
        },
        stripeSessionId: { type: String },
        trackingNumber: { type: String },
        carrier: { type: String },
        items: { type: [OrderItemSchema], required: true },
    },
    { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
