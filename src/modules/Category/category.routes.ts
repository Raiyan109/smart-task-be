import express from "express";
import {
  deleteACategoryInfo,
  findAllCategory,
  findAllDashboardCategory,
  findCategoryWisePageSingleCategory,
  findDropdownCategory,
  findFeaturedCategory,
  findNavbarCategory,
  findSingleCategory,
  postCategory,
  updateCategory,
} from "./category.controllers";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth } from "../../middlewares/auth";

const router = express.Router();

// Create, Update, Get category
router
  .route("/")
  .get(findAllCategory)
  .post(
    FileUploadHelper.ImageUpload.fields([
      { name: "category_home_logo", maxCount: 1 },
      { name: "category_navbar_logo", maxCount: 1 },
      { name: "category_banner", maxCount: 10 },
    ]),
    // auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_CREATE),
    postCategory
  )
  .patch(
    FileUploadHelper.ImageUpload.fields([
      { name: "category_home_logo", maxCount: 1 },
      { name: "category_navbar_logo", maxCount: 1 },
      { name: "category_banner", maxCount: 10 },
    ]),
    // auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_UPDATE),
    updateCategory
  )
  .delete(auth('admin'), deleteACategoryInfo);

// get all category in dashboard
router.route("/dashboard").get(auth('admin'), findAllDashboardCategory);

// get navbar categories
router.route("/navbar").get(findNavbarCategory);

// get dropdown categories
router.route("/dropdown").get(findDropdownCategory);

// get featured categories
router.route("/featured").get(findFeaturedCategory);


//get single category
router.route("/:_id").get(findSingleCategory)

// Category wise product page single category with subcategories
router.route("/products/:_id").get(findCategoryWisePageSingleCategory)

export const CategoryRoutes = router;
