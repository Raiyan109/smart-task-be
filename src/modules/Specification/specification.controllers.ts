import { NextFunction, Request, RequestHandler, Response } from "express";

import httpStatus from "http-status";

import { ISpecificationInterface } from "./specification.interface";
import {
  deleteSpecificationServices,
  findASpecificationInProductServices,
  findASpecificationSerialServices,
  findASpecificationServices,
  findAllSpecificationServices,
  postSpecificationServices,
  updateSpecificationServices,
} from "./specification.services";

import SpecificationModel from "./specification.model";
import AppError from "../../errors/AppError";
import sendResponse from "../../utils/sendResponse";
import { IProductInterface } from "../Product/product.interface";
import { generateUniqueSlug } from "../Product/product.constant";

// Add A Specification
export const postSpecification: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<ISpecificationInterface | any> => {
  try {
    const requestData = req.body;
    // Generate a unique slug for the product
    const specification_slug = await generateUniqueSlug(requestData?.specification_name);
    const findSpecificationIsExist: ISpecificationInterface | null =
      await findASpecificationServices(
        specification_slug,
        requestData?.category_id,
        requestData?.sub_category_id
      );
    if (findSpecificationIsExist) {
      throw new AppError(400, "Previously Added !");
    }
    const findSpecificationIsExistSerial: ISpecificationInterface | null =
      await findASpecificationSerialServices(
        requestData?.specification_serial,
        requestData?.category_id,
        requestData?.sub_category_id
      );
    if (findSpecificationIsExistSerial) {
      throw new AppError(400, "Previously Added This Serial !");
    }
    const specificationData: ISpecificationInterface = {
      ...requestData,
      specification_slug: specification_slug,
    }
    const result: ISpecificationInterface | {} =
      await postSpecificationServices(specificationData);
    if (result) {
      return sendResponse<ISpecificationInterface>(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Specification Added Successfully !",
      });
    } else {
      throw new AppError(400, "Specification Added Failed !");
    }
  } catch (error: any) {
    next(error);
  }
};

// Find All Specification
export const findAllSpecification: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<ISpecificationInterface | any> => {
  try {
    const { page, limit, searchTerm } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    const result: ISpecificationInterface[] | any =
      await findAllSpecificationServices(limitNumber, skip, searchTerm);
    const total = await SpecificationModel.countDocuments();
    return sendResponse<ISpecificationInterface>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Specification Found Successfully !",
      data: result,
      totalData: total,
    });
  } catch (error: any) {
    next(error);
  }
};

// Update A Specification
export const updateSpecification: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<ISpecificationInterface | any> => {
  try {
    const requestData = req.body;
    const findSpecificationIsExist: ISpecificationInterface | any =
      await findASpecificationServices(
        requestData?.specification_slug,
        requestData?.category_id,
        requestData?.sub_category_id
      );
    if (
      findSpecificationIsExist &&
      requestData?._id !== findSpecificationIsExist?._id.toString()
    ) {
      throw new AppError(400, "Previously Added !");
    }
    const findSpecificationIsExistSerial: ISpecificationInterface | null =
      await findASpecificationSerialServices(
        requestData?.specification_serial,
        requestData?.category_id,
        requestData?.sub_category_id
      );
    if (
      findSpecificationIsExistSerial &&
      findSpecificationIsExistSerial?._id?.toString() !== requestData?._id
    ) {
      throw new AppError(400, "Previously Added This Serial !");
    }
    const result: ISpecificationInterface | any =
      await updateSpecificationServices(requestData, requestData?._id);
    if (result?.modifiedCount > 0) {
      return sendResponse<ISpecificationInterface>(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Specification Update Successfully !",
      });
    } else {
      throw new AppError(400, "Specification Update Failed !");
    }
  } catch (error: any) {
    next(error);
  }
};

// delete A Specification item
export const deleteASpecificationInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const specification_id = req.body._id;
    const existProduct: IProductInterface | null =
      await findASpecificationInProductServices(specification_id);
    if (existProduct) {
      throw new AppError(400, "This Specification is exist in products !");
    }
    const result: ISpecificationInterface | any =
      await deleteSpecificationServices(specification_id);
    if (result?.deletedCount > 0) {
      return sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Specification Delete successfully !",
      });
    } else {
      throw new AppError(400, "Specification delete failed !");
    }
  } catch (error) {
    next(error);
  }
};
