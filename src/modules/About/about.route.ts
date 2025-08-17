import express from "express";
import { AboutController } from "./about.controller";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";

const router = express.Router();

router
    .route("/")
    .get(AboutController.getAbout)
    .post(
        FileUploadHelper.ImageUpload.fields([
            { name: "about_banner", maxCount: 1 },
            { name: "about_card_1_image", maxCount: 1 },
            { name: "about_card_2_image", maxCount: 1 },
            { name: "about_card_3_image", maxCount: 1 },
        ]),
        AboutController.createAbout
    )
    .patch(
        FileUploadHelper.ImageUpload.fields([
            { name: "about_banner", maxCount: 1 },
            { name: "about_card_1_image", maxCount: 1 },
            { name: "about_card_2_image", maxCount: 1 },
            { name: "about_card_3_image", maxCount: 1 },
        ]),
        AboutController.updateAbout
    )

export const AboutRoutes = router;
