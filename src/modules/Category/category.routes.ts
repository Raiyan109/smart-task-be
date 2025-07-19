import express from "express";
import {
  deleteACategoryInfo,
  findAllCategory,
  findAllDashboardCategory,
  findNestedCategory,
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
  .delete(auth('admin'),  deleteACategoryInfo);

//get single category
//router.route("/singleCategory").get(getSingleCategory)

// get all category in dashboard
router.route("/dashboard").get(auth('admin'),  findAllDashboardCategory);

// get nested category
router.route("/nested").get(findNestedCategory);

export const CategoryRoutes = router;
