"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutRoutes = void 0;
const express_1 = __importDefault(require("express"));
const about_controller_1 = require("./about.controller");
const FileUploadHelper_1 = require("../../helpers/FileUploadHelper");
const router = express_1.default.Router();
router
    .route("/")
    .get(about_controller_1.AboutController.getAbout)
    .post(FileUploadHelper_1.FileUploadHelper.ImageUpload.fields([
    { name: "about_banner", maxCount: 1 },
    { name: "about_card_1_image", maxCount: 1 },
    { name: "about_card_2_image", maxCount: 1 },
    { name: "about_card_3_image", maxCount: 1 },
]), about_controller_1.AboutController.createAbout)
    .patch(FileUploadHelper_1.FileUploadHelper.ImageUpload.fields([
    { name: "about_banner", maxCount: 1 },
    { name: "about_card_1_image", maxCount: 1 },
    { name: "about_card_2_image", maxCount: 1 },
    { name: "about_card_3_image", maxCount: 1 },
]), about_controller_1.AboutController.updateAbout);
exports.AboutRoutes = router;
