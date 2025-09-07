import express from "express";
import { ProductControllers } from "./product.controller";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth } from "../../middlewares/auth";

const router = express.Router();

// Create, Update, delete, Get product
router
    .route("/")
    .get(ProductControllers.findAllProduct)
    .post(FileUploadHelper.ImageUpload.any(), ProductControllers.postProduct)
    .patch(auth('admin'), FileUploadHelper.ImageUpload.any(), ProductControllers.updateProduct)
    .delete(auth('admin'), ProductControllers.deleteProduct);

router.route('/search').get(ProductControllers.findSearchProduct)
router.route('/dashboard').get(auth('admin'), ProductControllers.findAllDashboardProduct)

// get products by category
router.route('/categories/:slug').get(ProductControllers.findProductsByCategory)

// get products by subcategory
router.route('/subcategories/:slug').get(ProductControllers.findProductsBySubcategory)

// get products by ids (cart)
router.route('/ids').post(ProductControllers.findProductsByIds)

// get best deal products
router.route('/best-deals').post(ProductControllers.findBestDealProducts)

// get single product
router.route('/dashboard/:productId').get(ProductControllers.findSingleDashboardProduct)
router.route('/:id').get(ProductControllers.findSingleProduct)

router.route('/bulk-status').patch(ProductControllers.statusBulkUpdate)

export const ProductRoutes = router;