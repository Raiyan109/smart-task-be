import express from "express";
import { deleteAFilterInfo, findAllFilter, postFilter, updateFilter, updateFilterStatusForFrontend } from "./filter.controllers";

const router = express.Router();

// Create, Get Filter
router
  .route("/")
  .get(findAllFilter)
  .post(postFilter)
  .patch(updateFilter)
  .delete(deleteAFilterInfo);

// update filter status for frontend filter section
router.route('/uppdate_status').patch(updateFilterStatusForFrontend);

export const FilterRoutes = router;