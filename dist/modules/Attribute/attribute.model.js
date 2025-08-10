"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttributeModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const AttributeSchema = new mongoose_1.default.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "admins",
        // required: true,
    },
    attribute_updated_by: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "admins",
    },
    category_id: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
exports.AttributeModel = mongoose_1.default.model('attributes', AttributeSchema);
