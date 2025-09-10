import mongoose, { Schema } from 'mongoose';
import { IAttribute } from './attribute.interface';


const AttributeSchema = new mongoose.Schema<IAttribute>(
    {
        attribute_name: {
            required: true,
            type: String,
        },
        attribute_status: {
            required: true,
            type: String,
            enum: ["active", "in-active"],
            default: "active",
        },
        attribute_serial: {
            //required: true,
            type: Number,
        },
        attribute_publisher_id: {
            type: Schema.Types.ObjectId,
            ref: "admins",
            // required: true,
        },
        attribute_updated_by: {
            type: Schema.Types.ObjectId,
            ref: "admins",
        },
        category_id: {
            type: Schema.Types.ObjectId,
            ref: "categories",
        },
        attribute_values: [
            {
                attribute_value_name: { type: String, required: true },
                attribute_value_code: { type: String },
                attribute_value_status: {
                    type: String,
                    required: true,
                    enum: ["active", "in-active"],
                    default: "active"
                },
            },
        ],
        web_filter_show: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
    }
);

export const AttributeModel = mongoose.model<IAttribute>('attributes', AttributeSchema);