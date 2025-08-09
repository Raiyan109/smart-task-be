"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
// Variation Schema
const variationSchema = new mongoose_1.Schema({
    variation_name: {
        type: String,
        required: true
    },
    product_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "products", // Ensure this references the correct model
        required: true,
    },
    variation_price: {
        type: Number,
    },
    variation_discount_price: {
        type: Number,
    },
    variation_buying_price: {
        type: Number,
    },
    variation_quantity: {
        type: Number,
        required: true,
    },
    variation_alert_quantity: {
        type: Number,
    },
    variation_barcode: {
        type: String,
    },
    variation_barcode_image: {
        type: String,
    },
    variation_image: {
        type: String,
    },
    variation_image_key: {
        type: String,
    },
    variation_sku: {
        type: String
    },
}, {
    timestamps: true, // Automatically add createdAt and updatedAt fields
});
const VariationModel = (0, mongoose_1.model)("variations", variationSchema);
exports.default = VariationModel;
