"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRoutes = void 0;
const express_1 = __importDefault(require("express"));
const product_controller_1 = require("./product.controller");
const FileUploadHelper_1 = require("../../helpers/FileUploadHelper");
const auth_1 = require("../../middlewares/auth");
const router = express_1.default.Router();
// Create, Update, delete, Get product
router
    .route("/")
    .get(product_controller_1.ProductControllers.findAllProduct)
    .post((0, auth_1.auth)('admin'), FileUploadHelper_1.FileUploadHelper.ImageUpload.any(), product_controller_1.ProductControllers.postProduct)
    .patch((0, auth_1.auth)('admin'), FileUploadHelper_1.FileUploadHelper.ImageUpload.any(), product_controller_1.ProductControllers.updateProduct)
    .delete((0, auth_1.auth)('admin'), product_controller_1.ProductControllers.deleteProduct);
router.route('/search').get(product_controller_1.ProductControllers.findSearchProduct);
router.route('/dashboard').get((0, auth_1.auth)('admin'), product_controller_1.ProductControllers.findAllDashboardProduct);
router.route('/popular').get(product_controller_1.ProductControllers.findPopularProduct);
router.route('/hot-deals').get(product_controller_1.ProductControllers.findHotDealsProduct);
router.route('/new-uploaded').get(product_controller_1.ProductControllers.findNewUploadedProduct);
router.route('/offered').get(product_controller_1.ProductControllers.findOfferedProduct);
// get products by ids (cart)
router.route('/ids').post(product_controller_1.ProductControllers.findProductsByIds);
// get single product
router.route('/dashboard/:productId').get(product_controller_1.ProductControllers.findSingleDashboardProduct);
router.route('/:id').get(product_controller_1.ProductControllers.findSingleProduct);
router.route('/bulk-status').patch(product_controller_1.ProductControllers.statusBulkUpdate);
exports.ProductRoutes = router;
