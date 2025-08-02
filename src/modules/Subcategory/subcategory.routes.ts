import express from "express";

import { deleteASubcategoryInfo, findAllDashboardSubcategory, findAllGrocerySubcategory, findAllSubcategory, findSingleSubCategory, postSubcategory, updateSubcategory } from "./subcategory.controllers";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth } from "../../middlewares/auth";
const router = express.Router();

// Create, Update, Get sub category
router
  .route("/")
  .get(findAllSubcategory)
  .post(
    FileUploadHelper.ImageUpload.fields([
      { name: "subcategory_logo", maxCount: 1 },
      { name: "subcategory_banner", maxCount: 10 },
    ]),
    // auth('admin'), 
    postSubcategory
  )
  .patch(
    FileUploadHelper.ImageUpload.fields([
      { name: "subcategory_logo", maxCount: 1 },
      { name: "subcategory_banner", maxCount: 10 },
    ]),
    auth('admin'),
    updateSubcategory
  )
  .delete(auth('admin'), deleteASubcategoryInfo);

//get single sub category
//router.route("/singleCategory").get(getSingleCategory)

// get all sub category in dashboard
router.route("/dashboard").get(auth('admin'), findAllDashboardSubcategory);

// get all grocery sub category
router.route("/grocery").get(findAllGrocerySubcategory);

//get single subcategory
router.route("/:_id").get(findSingleSubCategory)

export const SubcategoryRoutes = router;
