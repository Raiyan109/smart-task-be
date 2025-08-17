import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { AboutService } from "./about.service";


// Create About
const createAbout = catchAsync(async (req, res) => {
    if (
        !req.files ||
        !("about_banner" in req.files) ||
        !("about_card_1_image" in req.files) ||
        !("about_card_2_image" in req.files) ||
        !("about_card_3_image" in req.files)
    ) {
        return sendResponse(res, {
            success: false,
            statusCode: httpStatus.BAD_REQUEST,
            message: "Banner and card images are required",
        });
    }

    let about_banner, about_banner_key;
    let about_card_1_image, about_card_1_image_key;
    let about_card_2_image, about_card_2_image_key;
    let about_card_3_image, about_card_3_image_key;

    // Upload all images
    const bannerUpload = await FileUploadHelper.uploadToSpaces(req.files["about_banner"][0]);
    if (bannerUpload) {
        about_banner = bannerUpload.Location;
        about_banner_key = bannerUpload.Key;
    }

    const card1Upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_1_image"][0]);
    if (card1Upload) {
        about_card_1_image = card1Upload.Location;
        about_card_1_image_key = card1Upload.Key;
    }

    const card2Upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_2_image"][0]);
    if (card2Upload) {
        about_card_2_image = card2Upload.Location;
        about_card_2_image_key = card2Upload.Key;
    }

    const card3Upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_3_image"][0]);
    if (card3Upload) {
        about_card_3_image = card3Upload.Location;
        about_card_3_image_key = card3Upload.Key;
    }

    const aboutData = {
        ...req.body,
        about_banner,
        about_banner_key,
        about_card_1_image,
        about_card_1_image_key,
        about_card_2_image,
        about_card_2_image_key,
        about_card_3_image,
        about_card_3_image_key,
    };

    const result = await AboutService.createAboutService(aboutData);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "About section created successfully",
        data: result,
    });
});

// Get About
const getAbout = catchAsync(async (req, res) => {
    const result = await AboutService.getAboutService();

    if (!result) {
        return sendResponse(res, {
            success: false,
            statusCode: httpStatus.NOT_FOUND,
            message: "No About section found",
        });
    }

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "About section retrieved successfully",
        data: result,
    });
});

// Update About
const updateAbout = catchAsync(async (req, res) => {
    const existing = await AboutService.getAboutService();

    let about_banner = existing?.about_banner || "";
    let about_banner_key = existing?.about_banner_key || "";
    let about_card_1_image = existing?.about_card_1_image || "";
    let about_card_1_image_key = existing?.about_card_1_image_key || "";
    let about_card_2_image = existing?.about_card_2_image || "";
    let about_card_2_image_key = existing?.about_card_2_image_key || "";
    let about_card_3_image = existing?.about_card_3_image || "";
    let about_card_3_image_key = existing?.about_card_3_image_key || "";

    // Replace files if uploaded
    if (req.files && "about_banner" in req.files) {
        if (about_banner_key) await FileUploadHelper.deleteFromSpaces(about_banner_key);
        const upload = await FileUploadHelper.uploadToSpaces(req.files["about_banner"][0]);
        about_banner = upload?.Location || about_banner;
        about_banner_key = upload?.Key || about_banner_key;
    }

    if (req.files && "about_card_1_image" in req.files) {
        if (about_card_1_image_key) await FileUploadHelper.deleteFromSpaces(about_card_1_image_key);
        const upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_1_image"][0]);
        about_card_1_image = upload?.Location || about_card_1_image;
        about_card_1_image_key = upload?.Key || about_card_1_image_key;
    }

    if (req.files && "about_card_2_image" in req.files) {
        if (about_card_2_image_key) await FileUploadHelper.deleteFromSpaces(about_card_2_image_key);
        const upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_2_image"][0]);
        about_card_2_image = upload?.Location || about_card_2_image;
        about_card_2_image_key = upload?.Key || about_card_2_image_key;
    }

    if (req.files && "about_card_3_image" in req.files) {
        if (about_card_3_image_key) await FileUploadHelper.deleteFromSpaces(about_card_3_image_key);
        const upload = await FileUploadHelper.uploadToSpaces(req.files["about_card_3_image"][0]);
        about_card_3_image = upload?.Location || about_card_3_image;
        about_card_3_image_key = upload?.Key || about_card_3_image_key;
    }

    const updatedData = {
        ...req.body,
        about_banner,
        about_banner_key,
        about_card_1_image,
        about_card_1_image_key,
        about_card_2_image,
        about_card_2_image_key,
        about_card_3_image,
        about_card_3_image_key,
    };

    const result = await AboutService.updateAboutService(updatedData);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "About section updated successfully",
        data: result,
    });
});


export const AboutController = {
    createAbout,
    getAbout,
    updateAbout,
};
