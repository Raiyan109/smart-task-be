"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttributeRoutes = void 0;
const express_1 = __importDefault(require("express"));
const attribute_controller_1 = require("./attribute.controller");
const router = express_1.default.Router();
// Create, Get category
router
    .route("/")
    .get(attribute_controller_1.AttributeControllers.getAllAttribute)
    .post(attribute_controller_1.AttributeControllers.postAttribute)
    .patch(attribute_controller_1.AttributeControllers.updateAttribute)
    .delete(attribute_controller_1.AttributeControllers.deleteAttribute);
// get attribute for adding product
router.route("/addProduct").get(attribute_controller_1.AttributeControllers.getAttributeForAddProduct);
// get attribute by category
router.route("/:categoryId").get(attribute_controller_1.AttributeControllers.getAttributeByCategory);
//get single 
//router.route("/singleBrand").get(getSingleBrand)
// get all category in dashboard
// router.route("/dashboard").get(BrandController.findAllDashboardBrands);
exports.AttributeRoutes = router;
