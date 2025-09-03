import { NextFunction, Request, RequestHandler, Response } from "express";
import {
    preOrderSearchableField,
    IPreOrder,
} from "./preOrder.interface";
import {
    deletePreOrderServices,
    findAllPreOrderServices,
    findAllDashboardPreOrderServices,
    findPreOrderByUserIdServices,
    postPreOrderServices,
    updatePreOrderServices,
} from "./preOrder.service";
import * as fs from "fs";

import httpStatus from 'http-status'
import slugify from "slugify";
import AppError from "../../errors/AppError";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import sendResponse from "../../utils/sendResponse";
import { PreOrderModel } from "./preOrder.model";


// Add A PreOrder
export const postPreOrder: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<IPreOrder | any> => {
    try {
        // if (req.files && "product_image" in req.files && req.body) {

        // } else {
        //     throw new AppError(400, "Image Upload Failed");
        // }
        // const userId = req.user._id

        const requestData = req.body;

        // get the preOrder image and upload
        let product_image;
        let product_image_key;
        if (req.files && "product_image" in req.files) {
            const preOrderImage = req.files["product_image"][0];
            const product_image_upload = await FileUploadHelper.uploadToSpaces(
                preOrderImage
            );
            product_image = product_image_upload?.Location;
            product_image_key = product_image_upload?.Key;
        }
        const data = { ...requestData, product_image, product_image_key };
        const result: IPreOrder | {} = await postPreOrderServices(data);

        if (result) {
            return sendResponse<IPreOrder>(res, {
                statusCode: httpStatus.OK,
                success: true,
                message: "Pre Order Added Successfully !",
            });
        } else {
            throw new AppError(400, "Pre Order Added Failed !");
        }
    } catch (error: any) {
        next(error);
    }
};

// Find All PreOrder
export const findAllPreOrder: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<IPreOrder | any> => {
    try {
        const { searchTerm, ...filterData } = req.query;
        const result: IPreOrder[] | any = await findAllPreOrderServices(searchTerm);
        return sendResponse<IPreOrder>(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: "Pre Order Found Successfully !",
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

// Find PreOrder by user id
export const findPreOrderByUserId: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<IPreOrder | any> => {
    try {
        const { page, limit, searchTerm } = req.query;
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;
        const userId = req.user._id

        const result: IPreOrder[] | any =
            await findPreOrderByUserIdServices(limitNumber, skip, searchTerm, userId);

        const andCondition = [];

        if (searchTerm) {
            andCondition.push({
                $or: preOrderSearchableField.map((field) => ({
                    [field]: {
                        $regex: searchTerm,
                        $options: "i",
                    },
                })),
            });
        }

        andCondition.push({
            user_id: userId, // again, use the correct field name
        });

        const whereCondition =
            andCondition.length > 0 ? { $and: andCondition } : {};

        const total = await PreOrderModel.countDocuments(whereCondition);

        return sendResponse<IPreOrder>(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: "Pre Order Found Successfully !",
            data: result,
            totalData: total,
        });
    } catch (error: any) {
        next(error);
    }
};

// Find All dashboard PreOrder
export const findAllDashboardPreOrder: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<IPreOrder | any> => {
    try {
        const { page, limit, searchTerm } = req.query;
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;
        const result: IPreOrder[] | any =
            await findAllDashboardPreOrderServices(limitNumber, skip, searchTerm);
        const andCondition = [];
        if (searchTerm) {
            andCondition.push({
                $or: preOrderSearchableField.map((field) => ({
                    [field]: {
                        $regex: searchTerm,
                        $options: "i",
                    },
                })),
            });
        }
        const whereCondition =
            andCondition.length > 0 ? { $and: andCondition } : {};
        const total = await PreOrderModel.countDocuments(whereCondition);
        return sendResponse<IPreOrder>(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: "Pre Order Found Successfully !",
            data: result,
            totalData: total,
        });
    } catch (error: any) {
        next(error);
    }
};

// Update A PreOrder
export const updatePreOrder: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<IPreOrder | any> => {
    try {
        if (req.files && "product_image" in req.files && req.body) {
            const requestData = req.body;


            // Find the preOrder that is being updated
            const preOrderToUpdate = await PreOrderModel.findById(requestData?._id);

            //console.log(preOrderToUpdate);


            if (!preOrderToUpdate) {
                throw new Error("PreOrder to update not found.");
            }

            // get the preOrder image and upload
            let product_image;
            let product_image_key;
            if (req.files && "product_image" in req.files) {
                const preOrderImage = req.files["product_image"][0];
                const product_image_upload = await FileUploadHelper.uploadToSpaces(
                    preOrderImage
                );
                product_image = product_image_upload?.Location;
                product_image_key = product_image_upload?.Key;
            }
            const data = { ...requestData, product_image, product_image_key };
            const result: IPreOrder | any = await updatePreOrderServices(
                data,
                requestData?._id
            );
            if (result?.modifiedCount > 0) {
                if (requestData?.product_image_key) {
                    await FileUploadHelper.deleteFromSpaces(
                        requestData?.product_image_key
                    );
                }
                return sendResponse<IPreOrder>(res, {
                    statusCode: httpStatus.OK,
                    success: true,
                    message: "Pre Order Update Successfully !",
                });
            } else {
                throw new AppError(400, "PreOrder Update Failed !");
            }
        } else {
            const requestData = req.body;

            // Find the preOrder that is being updated
            const preOrderToUpdate = await PreOrderModel.findById(requestData?._id);


            if (!preOrderToUpdate) {
                throw new Error("PreOrder to update not found.");
            }


            const data = { ...requestData };
            const result: IPreOrder | any = await updatePreOrderServices(
                data,
                requestData?._id
            );
            if (result?.modifiedCount > 0) {
                return sendResponse<IPreOrder>(res, {
                    statusCode: httpStatus.OK,
                    success: true,
                    message: "Pre Order Update Successfully !",
                });
            } else {
                throw new AppError(400, "Pre Order Update Failed !");
            }
        }
    } catch (error: any) {
        next(error);
    }
};

// delete A PreOrder item
export const deleteAPreOrderInfo = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const preOrder_id = req.body._id;

        const result = await deletePreOrderServices(preOrder_id);
        if (result?.deletedCount > 0) {
            if (req.body?.product_image_key) {
                await FileUploadHelper.deleteFromSpaces(req.body?.product_image_key);
            }
            return sendResponse(res, {
                statusCode: httpStatus.OK,
                success: true,
                message: "Pre Order Delete successfully !",
            });
        } else {
            throw new AppError(400, "Pre Order delete failed !");
        }
    } catch (error) {
        next(error);
    }
};


