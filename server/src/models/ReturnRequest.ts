import mongoose, { Schema, Document, Types } from 'mongoose';

export type ReturnStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'REFUNDED';

export interface IReturnRequest extends Document {
    orderId: Types.ObjectId;
    reason: string;
    status: ReturnStatus;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const ReturnRequestSchema = new Schema<IReturnRequest>(
    {
        orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
        reason: { type: String, required: true },
        status: {
            type: String,
            enum: ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED'],
            default: 'REQUESTED'
        },
        notes: { type: String },
    },
    { timestamps: true }
);

export const ReturnRequest = mongoose.model<IReturnRequest>('ReturnRequest', ReturnRequestSchema);
