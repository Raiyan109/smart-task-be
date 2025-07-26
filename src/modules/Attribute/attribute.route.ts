import express from 'express';
import { AttributeControllers } from './attribute.controller';

const router = express.Router();

// Create, Get category
router
    .route("/")
    .get(AttributeControllers.getAllAttribute)
    .post(
        AttributeControllers.postAttribute
    )
    .patch(
        AttributeControllers.updateAttribute
    )
    .delete(AttributeControllers.deleteAttribute);

// get attribute for adding product
router.route("/addProduct").get(AttributeControllers.getAttributeForAddProduct)

// get attribute by category
router.route("/:categoryId").get(AttributeControllers.getAttributeByCategory)

//get single 
//router.route("/singleBrand").get(getSingleBrand)

// get all category in dashboard
// router.route("/dashboard").get(BrandController.findAllDashboardBrands);

export const AttributeRoutes = router;