import mongoose, { Schema } from 'mongoose';
import { IPreOrder } from './preOrder.interface';

const PreOrderSchema = new mongoose.Schema<IPreOrder>(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: 'users',
        },
        product_image: {
            type: String,
        },
        product_image_key: {
            type: String,
        },
        product_name: {
            type: String,
            required: true,
        },
        preOrder_status: {
            type: String,
            required: true,
            enum: ['pending', 'processing', 'completed', 'cancelled'], // add/change statuses as needed
            default: 'pending',
        },
        customer_name: {
            type: String
        },
        customer_phone: {
            type: String
        },
        customer_address: {
            type: String
        },
    },
    {
        timestamps: true,
    }
);

export const PreOrderModel = mongoose.model<IPreOrder>('pre_orders', PreOrderSchema);
