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
exports.WebSettingsController = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const FileUploadHelper_1 = require("../../helpers/FileUploadHelper");
const webSettings_services_1 = require("./webSettings.services");
const createSettings = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.files || !("logo" in req.files) || !("favicon" in req.files)) {
        return (0, sendResponse_1.default)(res, {
            success: false,
            statusCode: http_status_1.default.BAD_REQUEST,
            message: 'Logo and favicon are required',
        });
    }
    let logo, logo_key;
    let favicon, favicon_key;
    let trusted, trusted_key;
    let design_section_image, design_section_image_key;
    let card_1_image, card_1_image_key;
    let card_2_image, card_2_image_key;
    let card_3_image, card_3_image_key;
    try {
        const logoImage = req.files["logo"][0];
        const faviconImage = req.files["favicon"][0];
        const trustedImage = req.files["trusted"][0];
        const design_section_Image = req.files["design_section_image"][0];
        const card_1_Image = req.files["card_1_image"][0];
        const card_2_Image = req.files["card_2_image"][0];
        const card_3_Image = req.files["card_3_image"][0];
        // Logo
        const logoUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(logoImage);
        if (logoUpload) {
            logo = logoUpload === null || logoUpload === void 0 ? void 0 : logoUpload.Location;
            logo_key = logoUpload === null || logoUpload === void 0 ? void 0 : logoUpload.Key;
        }
        // Favicon
        const faviconUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(faviconImage);
        if (faviconUpload) {
            favicon = faviconUpload.Location;
            favicon_key = faviconUpload.Key;
        }
        // Trusted
        const trustedUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(trustedImage);
        if (trustedUpload) {
            trusted = trustedUpload.Location;
            trusted_key = trustedUpload.Key;
        }
        // Design
        const design_section_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(design_section_Image);
        if (design_section_imageUpload) {
            design_section_image = design_section_imageUpload.Location;
            design_section_image_key = design_section_imageUpload.Key;
        }
        // Card 1
        const card_1_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_1_Image);
        if (card_1_imageUpload) {
            card_1_image = card_1_imageUpload.Location;
            card_1_image_key = card_1_imageUpload.Key;
        }
        // Card 2
        const card_2_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_2_Image);
        if (card_2_imageUpload) {
            card_2_image = card_2_imageUpload.Location;
            card_2_image_key = card_2_imageUpload.Key;
        }
        // Card 3
        const card_3_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_3_Image);
        if (card_3_imageUpload) {
            card_3_image = card_3_imageUpload.Location;
            card_3_image_key = card_3_imageUpload.Key;
        }
        const settingsData = Object.assign(Object.assign({}, req.body), { favicon, favicon_key,
            logo, logo_key,
            trusted, trusted_key,
            design_section_image, design_section_image_key,
            card_1_image, card_1_image_key,
            card_2_image, card_2_image_key,
            card_3_image, card_3_image_key });
        const result = yield webSettings_services_1.WebSettingsService.createSettingsServices(settingsData);
        return (0, sendResponse_1.default)(res, {
            success: true,
            statusCode: http_status_1.default.OK,
            message: "Settings created successfully",
            data: result,
        });
    }
    catch (error) {
        console.error("Error uploading files:", error);
        res.status(500).json({ message: "Internal server error", error });
    }
}));
// const getSettings = catchAsync(async (req, res) => {
//     const result = await WebSettingsService.getSettingsServices();
//     // Check if the database collection is empty or no matching data is found
//     if (!result) {
//         return sendResponse(res, {
//             success: false,
//             statusCode: httpStatus.NOT_FOUND,
//             message: 'No data found.',
//             data: [],
//         });
//     }
//     sendResponse(res, {
//         success: true,
//         statusCode: httpStatus.OK,
//         message: 'Settings retrieved successfully',
//         data: result,
//     });
// });
// Controller
const getSettings = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const fields = req.query.fields
        ? req.query.fields.split(',').map(field => field.trim())
        : undefined;
    const result = yield webSettings_services_1.WebSettingsService.getSettingsServices(fields);
    if (!result) {
        return (0, sendResponse_1.default)(res, {
            success: true,
            statusCode: http_status_1.default.NO_CONTENT,
            message: 'No data found.',
            data: [],
        });
    }
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: 'Settings retrieved successfully',
        data: result,
    });
}));
const updateSettings = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Fetch existing settings from DB to get old image keys
    const existingSettings = yield webSettings_services_1.WebSettingsService.getSettingsServices();
    // Default values if settings don't exist
    let logo = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.logo) || "";
    let logo_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.logo_key) || "";
    let favicon = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.favicon) || "";
    let favicon_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.favicon_key) || "";
    let trusted = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.trusted) || "";
    let trusted_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.trusted_key) || "";
    let design_section_image = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.design_section_image) || "";
    let design_section_image_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.design_section_image_key) || "";
    let card_1_image = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_1_image) || "";
    let card_1_image_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_1_image_key) || "";
    let card_2_image = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_2_image) || "";
    let card_2_image_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_2_image_key) || "";
    let card_3_image = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_3_image) || "";
    let card_3_image_key = (existingSettings === null || existingSettings === void 0 ? void 0 : existingSettings.card_3_image_key) || "";
    try {
        if (req.files && "logo" in req.files) {
            const logoImage = req.files["logo"][0];
            // Delete old logo from Spaces if it exists
            if (logo_key) {
                console.log("Deleting old logo from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(logo_key);
            }
            // Upload new logo
            console.log("Uploading new logo...");
            const logoUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(logoImage);
            if (logoUpload) {
                logo = logoUpload === null || logoUpload === void 0 ? void 0 : logoUpload.Location;
                logo_key = logoUpload === null || logoUpload === void 0 ? void 0 : logoUpload.Key;
            }
        }
        if (req.files && "favicon" in req.files) {
            const faviconImage = req.files["favicon"][0];
            // Delete old favicon from Spaces if it exists
            if (favicon_key) {
                console.log("Deleting old favicon from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(favicon_key);
            }
            // Upload new favicon
            console.log("Uploading new favicon...");
            const faviconUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(faviconImage);
            if (faviconUpload) {
                favicon = faviconUpload.Location;
                favicon_key = faviconUpload.Key;
            }
        }
        if (req.files && "trusted" in req.files) {
            const trustedImage = req.files["trusted"][0];
            // Delete old trusted from Spaces if it exists
            if (trusted_key) {
                console.log("Deleting old trusted from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(trusted_key);
            }
            // Upload new trusted
            console.log("Uploading new trusted...");
            const trustedUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(trustedImage);
            if (trustedUpload) {
                trusted = trustedUpload.Location;
                trusted_key = trustedUpload.Key;
            }
        }
        if (req.files && "design_section_image" in req.files) {
            const design_section_Image = req.files["design_section_image"][0];
            // Delete old design_section_image from Spaces if it exists
            if (design_section_image_key) {
                console.log("Deleting old design_section_image from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(design_section_image_key);
            }
            // Upload new design_section_image
            console.log("Uploading new design_section_image...");
            const design_section_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(design_section_Image);
            if (design_section_imageUpload) {
                design_section_image = design_section_imageUpload.Location;
                design_section_image_key = design_section_imageUpload.Key;
            }
        }
        if (req.files && "card_1_image" in req.files) {
            const card_1_Image = req.files["card_1_image"][0];
            // Delete old card_1_image from Spaces if it exists
            if (card_1_image_key) {
                console.log("Deleting old card_1_image from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(card_1_image_key);
            }
            // Upload new card_1_image
            console.log("Uploading new card_1_image...");
            const card_1_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_1_Image);
            if (card_1_imageUpload) {
                card_1_image = card_1_imageUpload.Location;
                card_1_image_key = card_1_imageUpload.Key;
            }
        }
        if (req.files && "card_2_image" in req.files) {
            const card_2_Image = req.files["card_2_image"][0];
            // Delete old card_2_image from Spaces if it exists
            if (card_2_image_key) {
                console.log("Deleting old card_2_image from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(card_2_image_key);
            }
            // Upload new card_2_image
            console.log("Uploading new card_2_image...");
            const card_2_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_2_Image);
            if (card_2_imageUpload) {
                card_2_image = card_2_imageUpload.Location;
                card_2_image_key = card_2_imageUpload.Key;
            }
        }
        if (req.files && "card_3_image" in req.files) {
            const card_3_Image = req.files["card_3_image"][0];
            // Delete old card_3_image from Spaces if it exists
            if (card_3_image_key) {
                console.log("Deleting old card_3_image from DigitalOcean Spaces...");
                yield FileUploadHelper_1.FileUploadHelper.deleteFromSpaces(card_3_image_key);
            }
            // Upload new card_3_image
            console.log("Uploading new card_3_image...");
            const card_3_imageUpload = yield FileUploadHelper_1.FileUploadHelper.uploadToSpaces(card_3_Image);
            if (card_3_imageUpload) {
                card_3_image = card_3_imageUpload.Location;
                card_3_image_key = card_3_imageUpload.Key;
            }
        }
        // Prepare updated data
        const updatedSettingsData = Object.assign({ logo,
            logo_key,
            favicon,
            favicon_key,
            trusted,
            trusted_key,
            design_section_image,
            design_section_image_key,
            card_1_image, card_1_image_key,
            card_2_image, card_2_image_key,
            card_3_image, card_3_image_key }, req.body);
        // console.log(updatedSettingsData, 'updatedSettingsData from controller');
        const result = yield webSettings_services_1.WebSettingsService.updateSettingsServices(updatedSettingsData);
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.OK,
            success: true,
            message: "Settings updated successfully",
            data: result,
        });
    }
    catch (error) {
        console.error("Error updating settings:", error);
        res.status(500).json({ message: "Internal server error", error });
    }
}));
exports.WebSettingsController = {
    createSettings,
    getSettings,
    updateSettings
};
