import express from "express";
import {
  deleteACategoryInfo,
  findAllCategory,
  findAllDashboardCategory,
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
      { name: "category_logo", maxCount: 1 },
      { name: "category_banner", maxCount: 10 },
    ]),
    // auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_CREATE),
    postCategory
  )
  .patch(
    FileUploadHelper.ImageUpload.fields([
      { name: "category_logo", maxCount: 1 },
      { name: "category_banner", maxCount: 10 },
    ]),
    // auth('admin'), checkAdminPermission(AdminPermissions.CATEGORY_UPDATE),
    updateCategory
  )
  .delete(auth('admin'), deleteACategoryInfo);

//get single category
router.route("/:_id").get(findSingleCategory)

// get all category in dashboard
router.route("/dashboard").get(auth('admin'), findAllDashboardCategory);

// get navbar categories
router.route("/navbar").get(findNavbarCategory);

// get featured categories
router.route("/featured").get(findFeaturedCategory);


export const CategoryRoutes = router;
