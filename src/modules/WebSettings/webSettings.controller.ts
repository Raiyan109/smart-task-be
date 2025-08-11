
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import httpStatus from 'http-status';
import { FileUploadHelper } from '../../helpers/FileUploadHelper';
import { WebSettingsService } from './webSettings.services';
import AppError from '../../errors/AppError';



const createSettings = catchAsync(async (req, res) => {
    if (!req.files || !("logo" in req.files) || !("favicon" in req.files)) {
        return sendResponse(res, {
            success: false,
            statusCode: httpStatus.BAD_REQUEST,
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
        const logoUpload = await FileUploadHelper.uploadToSpaces(logoImage);
        if (logoUpload) {
            logo = logoUpload?.Location;
            logo_key = logoUpload?.Key;
        }

        // Favicon
        const faviconUpload = await FileUploadHelper.uploadToSpaces(faviconImage);
        if (faviconUpload) {
            favicon = faviconUpload.Location;
            favicon_key = faviconUpload.Key;
        }

        // Trusted
        const trustedUpload = await FileUploadHelper.uploadToSpaces(trustedImage);
        if (trustedUpload) {
            trusted = trustedUpload.Location;
            trusted_key = trustedUpload.Key;
        }

        // Design
        const design_section_imageUpload = await FileUploadHelper.uploadToSpaces(design_section_Image);
        if (design_section_imageUpload) {
            design_section_image = design_section_imageUpload.Location;
            design_section_image_key = design_section_imageUpload.Key;
        }

        // Card 1
        const card_1_imageUpload = await FileUploadHelper.uploadToSpaces(card_1_Image);
        if (card_1_imageUpload) {
            card_1_image = card_1_imageUpload.Location;
            card_1_image_key = card_1_imageUpload.Key;
        }

        // Card 2
        const card_2_imageUpload = await FileUploadHelper.uploadToSpaces(card_2_Image);
        if (card_2_imageUpload) {
            card_2_image = card_2_imageUpload.Location;
            card_2_image_key = card_2_imageUpload.Key;
        }

        // Card 3
        const card_3_imageUpload = await FileUploadHelper.uploadToSpaces(card_3_Image);
        if (card_3_imageUpload) {
            card_3_image = card_3_imageUpload.Location;
            card_3_image_key = card_3_imageUpload.Key;
        }

        const settingsData = {
            ...req.body,
            favicon, favicon_key,
            logo, logo_key,
            trusted, trusted_key,
            design_section_image, design_section_image_key,
            card_1_image, card_1_image_key,
            card_2_image, card_2_image_key,
            card_3_image, card_3_image_key,
        };

        const result = await WebSettingsService.createSettingsServices(settingsData);

        return sendResponse(res, {
            success: true,
            statusCode: httpStatus.OK,
            message: "Settings created successfully",
            data: result,
        });
    } catch (error) {
        console.error("Error uploading files:", error);
        res.status(500).json({ message: "Internal server error", error });
    }
});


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
const getSettings = catchAsync(async (req, res) => {
    const fields = req.query.fields
        ? (req.query.fields as string).split(',').map(field => field.trim())
        : undefined;

    const result = await WebSettingsService.getSettingsServices(fields);

    if (!result) {
        return sendResponse(res, {
            success: true,
            statusCode: httpStatus.NO_CONTENT,
            message: 'No data found.',
            data: [],
        });
    }

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: 'Settings retrieved successfully',
        data: result,
    });
});


const updateSettings = catchAsync(async (req, res) => {
    // Fetch existing settings from DB to get old image keys
    const existingSettings = await WebSettingsService.getSettingsServices();

    // Default values if settings don't exist
    let logo = existingSettings?.logo || "";
    let logo_key = existingSettings?.logo_key || "";
    let favicon = existingSettings?.favicon || "";
    let favicon_key = existingSettings?.favicon_key || "";
    let trusted = existingSettings?.trusted || "";
    let trusted_key = existingSettings?.trusted_key || "";
    let design_section_image = existingSettings?.design_section_image || "";
    let design_section_image_key = existingSettings?.design_section_image_key || "";
    let card_1_image = existingSettings?.card_1_image || "";
    let card_1_image_key = existingSettings?.card_1_image_key || "";
    let card_2_image = existingSettings?.card_2_image || "";
    let card_2_image_key = existingSettings?.card_2_image_key || "";
    let card_3_image = existingSettings?.card_3_image || "";
    let card_3_image_key = existingSettings?.card_3_image_key || "";

    try {
        if (req.files && "logo" in req.files) {
            const logoImage = req.files["logo"][0];

            // Delete old logo from Spaces if it exists
            if (logo_key) {
                console.log("Deleting old logo from DigitalOcean Spaces...");
                await FileUploadHelper.deleteFromSpaces(logo_key);
            }

            // Upload new logo
            console.log("Uploading new logo...");
            const logoUpload = await FileUploadHelper.uploadToSpaces(logoImage);
            if (logoUpload) {
                logo = logoUpload?.Location;
                logo_key = logoUpload?.Key;
            }
        }

        if (req.files && "favicon" in req.files) {
            const faviconImage = req.files["favicon"][0];

            // Delete old favicon from Spaces if it exists
            if (favicon_key) {
                console.log("Deleting old favicon from DigitalOcean Spaces...");
                await FileUploadHelper.deleteFromSpaces(favicon_key);
            }

            // Upload new favicon
            console.log("Uploading new favicon...");
            const faviconUpload = await FileUploadHelper.uploadToSpaces(faviconImage);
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
                await FileUploadHelper.deleteFromSpaces(trusted_key);
            }

            // Upload new trusted
            console.log("Uploading new trusted...");
            const trustedUpload = await FileUploadHelper.uploadToSpaces(trustedImage);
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
                await FileUploadHelper.deleteFromSpaces(design_section_image_key);
            }

            // Upload new design_section_image
            console.log("Uploading new design_section_image...");
            const design_section_imageUpload = await FileUploadHelper.uploadToSpaces(design_section_Image);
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
                await FileUploadHelper.deleteFromSpaces(card_1_image_key);
            }

            // Upload new card_1_image
            console.log("Uploading new card_1_image...");
            const card_1_imageUpload = await FileUploadHelper.uploadToSpaces(card_1_Image);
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
                await FileUploadHelper.deleteFromSpaces(card_2_image_key);
            }

            // Upload new card_2_image
            console.log("Uploading new card_2_image...");
            const card_2_imageUpload = await FileUploadHelper.uploadToSpaces(card_2_Image);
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
                await FileUploadHelper.deleteFromSpaces(card_3_image_key);
            }

            // Upload new card_3_image
            console.log("Uploading new card_3_image...");
            const card_3_imageUpload = await FileUploadHelper.uploadToSpaces(card_3_Image);
            if (card_3_imageUpload) {
                card_3_image = card_3_imageUpload.Location;
                card_3_image_key = card_3_imageUpload.Key;
            }
        }

        // Prepare updated data
        const updatedSettingsData = {
            logo,
            logo_key,
            favicon,
            favicon_key,
            trusted,
            trusted_key,
            design_section_image,
            design_section_image_key,
            card_1_image, card_1_image_key,
            card_2_image, card_2_image_key,
            card_3_image, card_3_image_key,
            ...req.body,
        };
        // console.log(updatedSettingsData, 'updatedSettingsData from controller');

        const result = await WebSettingsService.updateSettingsServices(updatedSettingsData);

        sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: "Settings updated successfully",
            data: result,
        });
    } catch (error) {
        console.error("Error updating settings:", error);
        res.status(500).json({ message: "Internal server error", error });
    }
});




export const WebSettingsController = {
    createSettings,
    getSettings,
    updateSettings
};