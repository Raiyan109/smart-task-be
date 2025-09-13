import express from 'express';

import { BrandController, findSingleBrand } from './brand.controller';

import { BrandValidation } from './brand.validation';
import validateRequest from '../../middlewares/validateRequest';
import { FileUploadHelper } from '../../helpers/FileUploadHelper';

const router = express.Router();

// Create, Get category
router
    .route("/")
    .get(BrandController.findAllBrand)
    .post(
        FileUploadHelper.ImageUpload.fields([
            { name: "brand_logo", maxCount: 1 },
        ]),
        BrandController.postBrand
    )
    .patch(
        FileUploadHelper.ImageUpload.fields([
            { name: "brand_logo", maxCount: 1 },
        ]),
        validateRequest(BrandValidation.UpdateBrandSchema),
        BrandController.updateBrand
    )
    .delete(BrandController.deleteABrandInfo);

//get single brand
router.route("/singleBrand/:_id").get(findSingleBrand)

// get all brand in dashboard
router.route("/dashboard").get(BrandController.findAllDashboardBrands);

export const BrandRoutes = router;