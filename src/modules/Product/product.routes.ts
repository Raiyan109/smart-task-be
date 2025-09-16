import express from "express";
import { ProductControllers } from "./product.controller";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth } from "../../middlewares/auth";
import { loadActiveOffers } from "../../middlewares/loadActiveOffers";

const router = express.Router();

// Create, Update, delete, Get product
router
    .route("/")
    .get(loadActiveOffers, ProductControllers.findAllProduct)
    .post(FileUploadHelper.ImageUpload.any(), ProductControllers.postProduct)
    .patch(auth('admin'), FileUploadHelper.ImageUpload.any(), ProductControllers.updateProduct)
    .delete(auth('admin'), ProductControllers.deleteProduct);

router.route('/search').get(loadActiveOffers, ProductControllers.findSearchProduct)
router.route('/dashboard').get(auth('admin'), ProductControllers.findAllDashboardProduct)

// get products by category
router.route('/categories/:slug').get(loadActiveOffers, ProductControllers.findProductsByCategory)

// get products by subcategory
router.route('/subcategories/:slug').get(loadActiveOffers, ProductControllers.findProductsBySubcategory)

// get products by ids (cart)
router.route('/ids').post(ProductControllers.findProductsByIds)

// get single product
router.route('/dashboard/:productId').get(ProductControllers.findSingleDashboardProduct)
router.route('/single-product/:id').get(loadActiveOffers, ProductControllers.findSingleProduct)

// get home page products
router.route('/best-deals').get(loadActiveOffers, ProductControllers.findBestDealProducts)
router.route('/recently').get(loadActiveOffers, ProductControllers.findRecentlyAddedProducts)
router.route('/trending').get(loadActiveOffers, ProductControllers.findTrendingProducts)
router.route('/hot').get(loadActiveOffers, ProductControllers.findHotProducts)

router.route('/bulk-status').patch(ProductControllers.statusBulkUpdate)

export const ProductRoutes = router;