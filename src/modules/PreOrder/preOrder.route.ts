import express from "express";
import {
    deleteAPreOrderInfo,
    findAllPreOrder,
    findAllDashboardPreOrder,
    findPreOrderByUserId,
    postPreOrder,
    updatePreOrder,
} from "./preOrder.controller";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { auth, checkAdminPermission } from "../../middlewares/auth";
import { AdminPermissions } from "../Role/role.constants";

const router = express.Router();

// Create, Update, Get preOrder
router
    .route("/")
    .get(auth('admin'), checkAdminPermission(AdminPermissions.CUSTOM_ORDER_VIEW), findAllPreOrder)
    .post(
        FileUploadHelper.ImageUpload.fields([
            { name: "product_image", maxCount: 1 },
        ]),
        postPreOrder
    )
    .patch(
        FileUploadHelper.ImageUpload.fields([
            { name: "product_image", maxCount: 1 },
        ]),
        updatePreOrder
    )
    .delete(auth('admin'), checkAdminPermission(AdminPermissions.CUSTOM_ORDER_DELETE), deleteAPreOrderInfo);

//get preOrder by id
router.route("/user").get(auth('user'), findPreOrderByUserId)

// get all preOrder in dashboard
// router.route("/dashboard").get(findAllDashboardPreOrder);

export const PreOrderRoutes = router;
