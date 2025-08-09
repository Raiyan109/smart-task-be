"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const category_controllers_1 = require("./category.controllers");
const FileUploadHelper_1 = require("../../helpers/FileUploadHelper");
const auth_1 = require("../../middlewares/auth");
const router = express_1.default.Router();
// Create, Update, Get category
router
    .route("/")
    .get(category_controllers_1.findAllCategory)
    .post(FileUploadHelper_1.FileUploadHelper.ImageUpload.fields([
    { name: "category_logo", maxCount: 1 },
    { name: "category_banner", maxCount: 10 },
]), 
// auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_CREATE),
category_controllers_1.postCategory)
    .patch(FileUploadHelper_1.FileUploadHelper.ImageUpload.fields([
    { name: "category_logo", maxCount: 1 },
    { name: "category_banner", maxCount: 10 },
]), 
// auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_UPDATE),
category_controllers_1.updateCategory)
    .delete((0, auth_1.auth)('admin'), category_controllers_1.deleteACategoryInfo);
// get all category in dashboard
router.route("/dashboard").get((0, auth_1.auth)('admin'), category_controllers_1.findAllDashboardCategory);
// get navbar categories
router.route("/navbar").get(category_controllers_1.findNavbarCategory);
// get featured categories
router.route("/featured").get(category_controllers_1.findFeaturedCategory);
//get single category
router.route("/:_id").get(category_controllers_1.findSingleCategory);
// Category wise product page single category with subcategories
router.route("/products/:_id").get(category_controllers_1.findCategoryWisePageSingleCategory);
exports.CategoryRoutes = router;
