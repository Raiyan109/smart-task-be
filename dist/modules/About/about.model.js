"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const AboutSchema = new mongoose_1.default.Schema({
    about_banner: {
        type: String,
        required: true,
    },
    about_banner_key: {
        type: String,
        required: true,
    },
    about_title: {
        type: String,
        required: true,
    },
    about_subtitle: {
        type: String,
        required: true,
    },
    about_description: {
        type: String,
        required: true,
    },
    about_card_1_image: {
        type: String,
        required: true,
    },
    about_card_1_image_key: {
        type: String,
        required: true,
    },
    about_card_1_title: {
        type: String,
        required: true,
    },
    about_card_1_description: {
        type: String,
        required: true,
    },
    about_card_2_image: {
        type: String,
        required: true,
    },
    about_card_2_image_key: {
        type: String,
        required: true,
    },
    about_card_2_title: {
        type: String,
        required: true,
    },
    about_card_2_description: {
        type: String,
        required: true,
    },
    about_card_3_image: {
        type: String,
        required: true,
    },
    about_card_3_image_key: {
        type: String,
        required: true,
    },
    about_card_3_title: {
        type: String,
        required: true,
    },
    about_card_3_description: {
        type: String,
        required: true,
    },
}, {
    timestamps: true,
});
exports.AboutModel = mongoose_1.default.model("abouts", AboutSchema);
