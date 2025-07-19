import express from "express";
import { ProductControllers } from "./product.controller";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth } from "../../middlewares/auth";

const router = express.Router();

// Create, Update, delete, Get product
router
    .route("/")
    .get(ProductControllers.findAllProduct)
    .post(auth('admin'),  FileUploadHelper.ImageUpload.any(), ProductControllers.postProduct)
    .patch(auth('admin'),  FileUploadHelper.ImageUpload.any(), ProductControllers.updateProduct)
    .delete(auth('admin'),  ProductControllers.deleteProduct);

router.route('/search').get(ProductControllers.findSearchProduct)
router.route('/dashboard').get(auth('admin'),  ProductControllers.findAllDashboardProduct)
router.route('/popular').get(ProductControllers.findPopularProduct)
router.route('/hot-deals').get(ProductControllers.findHotDealsProduct)
router.route('/new-uploaded').get(ProductControllers.findNewUploadedProduct)
router.route('/offered').get(ProductControllers.findOfferedProduct)

// get products by ids (cart)
router.route('/ids').post(ProductControllers.findProductsByIds)

// get single product
router.route('/dashboard/:productId').get(ProductControllers.findSingleDashboardProduct)
router.route('/:id').get(ProductControllers.findSingleProduct)

router.route('/bulk-status').patch(ProductControllers.statusBulkUpdate)

export const ProductRoutes = router;