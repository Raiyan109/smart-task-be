"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutController = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const FileUploadHelper_1 = require("../../helpers/FileUploadHelper");
const about_service_1 = require("./about.service");
// Create About
const createAbout = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.files ||
        !("about_banner" in req.files) ||
        !("about_card_1_image" in req.files) ||
        !("about_card_2_image" in req.files) ||
        !("about_card_3_image" in req.files)) {
        return (0, sendResponse_1.default)(res, {
            success: false,
            statusCode: http_status_1.default.BAD_REQUEST,
            message: "Banner and card images are required",
        });
    }
    let about_banner, about_banner_key;
    let about_card_1_image, about_card_1_image_key;
    let about_card_2_image, about_card_2_image_key;
    let about_card_3_image, about_card_3_image_key;
    // Upload all images
    const bannerUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_banner"][0]);
    if (bannerUpload) {
        about_banner = bannerUpload.Location;
        about_banner_key = bannerUpload.Key;
    }
    const card1Upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_1_image"][0]);
    if (card1Upload) {
        about_card_1_image = card1Upload.Location;
        about_card_1_image_key = card1Upload.Key;
    }
    const card2Upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_2_image"][0]);
    if (card2Upload) {
        about_card_2_image = card2Upload.Location;
        about_card_2_image_key = card2Upload.Key;
    }
    const card3Upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_3_image"][0]);
    if (card3Upload) {
        about_card_3_image = card3Upload.Location;
        about_card_3_image_key = card3Upload.Key;
    }
    const aboutData = Object.assign(Object.assign({}, req.body), { about_banner,
        about_banner_key,
        about_card_1_image,
        about_card_1_image_key,
        about_card_2_image,
        about_card_2_image_key,
        about_card_3_image,
        about_card_3_image_key });
    const result = yield about_service_1.AboutService.createAboutService(aboutData);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: "About section created successfully",
        data: result,
    });
}));
// Get About
const getAbout = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield about_service_1.AboutService.getAboutService();
    if (!result) {
        return (0, sendResponse_1.default)(res, {
            success: false,
            statusCode: http_status_1.default.NOT_FOUND,
            message: "No About section found",
        });
    }
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: "About section retrieved successfully",
        data: result,
    });
}));
// Update About
const updateAbout = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield about_service_1.AboutService.getAboutService();
    let about_banner = (existing === null || existing === void 0 ? void 0 : existing.about_banner) || "";
    let about_banner_key = (existing === null || existing === void 0 ? void 0 : existing.about_banner_key) || "";
    let about_card_1_image = (existing === null || existing === void 0 ? void 0 : existing.about_card_1_image) || "";
    let about_card_1_image_key = (existing === null || existing === void 0 ? void 0 : existing.about_card_1_image_key) || "";
    let about_card_2_image = (existing === null || existing === void 0 ? void 0 : existing.about_card_2_image) || "";
    let about_card_2_image_key = (existing === null || existing === void 0 ? void 0 : existing.about_card_2_image_key) || "";
    let about_card_3_image = (existing === null || existing === void 0 ? void 0 : existing.about_card_3_image) || "";
    let about_card_3_image_key = (existing === null || existing === void 0 ? void 0 : existing.about_card_3_image_key) || "";
    // Replace files if uploaded
    if (req.files && "about_banner" in req.files) {
        if (about_banner_key)
            yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(about_banner_key);
        const upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_banner"][0]);
        about_banner = (upload === null || upload === void 0 ? void 0 : upload.Location) || about_banner;
        about_banner_key = (upload === null || upload === void 0 ? void 0 : upload.Key) || about_banner_key;
    }
    if (req.files && "about_card_1_image" in req.files) {
        if (about_card_1_image_key)
            yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(about_card_1_image_key);
        const upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_1_image"][0]);
        about_card_1_image = (upload === null || upload === void 0 ? void 0 : upload.Location) || about_card_1_image;
        about_card_1_image_key = (upload === null || upload === void 0 ? void 0 : upload.Key) || about_card_1_image_key;
    }
    if (req.files && "about_card_2_image" in req.files) {
        if (about_card_2_image_key)
            yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(about_card_2_image_key);
        const upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_2_image"][0]);
        about_card_2_image = (upload === null || upload === void 0 ? void 0 : upload.Location) || about_card_2_image;
        about_card_2_image_key = (upload === null || upload === void 0 ? void 0 : upload.Key) || about_card_2_image_key;
    }
    if (req.files && "about_card_3_image" in req.files) {
        if (about_card_3_image_key)
            yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(about_card_3_image_key);
        const upload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(req.files["about_card_3_image"][0]);
        about_card_3_image = (upload === null || upload === void 0 ? void 0 : upload.Location) || about_card_3_image;
        about_card_3_image_key = (upload === null || upload === void 0 ? void 0 : upload.Key) || about_card_3_image_key;
    }
    const updatedData = Object.assign(Object.assign({}, req.body), { about_banner,
        about_banner_key,
        about_card_1_image,
        about_card_1_image_key,
        about_card_2_image,
        about_card_2_image_key,
        about_card_3_image,
        about_card_3_image_key });
    const result = yield about_service_1.AboutService.updateAboutService(updatedData);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: "About section updated successfully",
        data: result,
    });
}));
exports.AboutController = {
    createAbout,
    getAbout,
    updateAbout,
};
