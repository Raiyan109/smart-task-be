import { NextFunction, Request, RequestHandler, Response } from "express";
import httpStatus from "http-status";
import {
  deleteFilterServices,
  findAFilterInProductServices,
  findAFilterSerialServices,
  findAFilterServices,
  findAllFilterServices,
  postFilterServices,
  updateFilterServices,
  updateFilterStatusForFrontendServices,
} from "./filter.services";
import { IFilterInterface } from "./filter.interface";

import FilterModel from "./filter.model";
import AppError from "../../errors/AppError";
import sendResponse from "../../utils/sendResponse";
import { IProductInterface } from "../Product/product.interface";
import { generateUniqueSlug } from "../Product/product.constant";

// Add A Filter
export const postFilter: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<IFilterInterface | any> => {
  try {
    const requestData = req.body;
    const filter_slug = await generateUniqueSlug(requestData?.filter_name);
    const findFilterIsExist: IFilterInterface | null =
      await findAFilterServices(
        filter_slug,
        requestData?.category_id,
        requestData?.subcategory_id,
        requestData?.specification_id
      );
    if (findFilterIsExist) {
      throw new AppError(400, "Previously Added !");
    }
    const findFilterSerialIsExist: IFilterInterface | null =
      await findAFilterSerialServices(
        requestData?.filter_serial,
        requestData?.category_id,
        requestData?.subcategory_id,
        requestData?.specification_id,
      );
    if (findFilterSerialIsExist) {
      throw new AppError(400, "Previously Added This Serial !");
    }
    const filterData: IFilterInterface = {
      ...requestData,
      filter_slug: filter_slug,
    }
    const result: IFilterInterface | {} = await postFilterServices(filterData);
    if (result) {
      return sendResponse<IFilterInterface>(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Filter Added Successfully !",
      });
    } else {
      throw new AppError(400, "Filter Added Failed !");
    }
  } catch (error: any) {
    next(error);
  }
};

// Find All Filter
export const findAllFilter: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<IFilterInterface | any> => {
  try {
    const { page, limit, searchTerm } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    const result: IFilterInterface[] | any = await findAllFilterServices(
      limitNumber,
      skip,
      searchTerm
    );
    const total = await FilterModel.countDocuments();
    return sendResponse<IFilterInterface>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Filter Found Successfully !",
      data: result,
      totalData: total,
    });
  } catch (error: any) {
    next(error);
  }
};

// Update A Filter
export const updateFilter: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<IFilterInterface | any> => {
  try {
    const requestData = req.body;
    const findFilterIsExist: IFilterInterface | null =
      await findAFilterServices(
        requestData?.filter_slug,
        requestData?.category_id,
        requestData?.subcategory_id,
        requestData?.specification_id
      );
    if (
      findFilterIsExist &&
      requestData?._id !== findFilterIsExist?._id.toString()
    ) {
      throw new AppError(400, "Previously Added !");
    }
    const findFilterSerialIsExist: IFilterInterface | null =
      await findAFilterSerialServices(
        requestData?.filter_serial,
        requestData?.category_id,
        requestData?.subcategory_id,
        requestData?.specification_id,
      );
    if (
      findFilterSerialIsExist &&
      requestData?._id !== findFilterSerialIsExist?._id.toString()
    ) {
      throw new AppError(400, "Previously Added This Serial !");
    }
    const result: IFilterInterface | any = await updateFilterServices(
      requestData,
      requestData?._id
    );
    if (result?.modifiedCount > 0) {
      return sendResponse<IFilterInterface>(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Filter Update Successfully !",
      });
    } else {
      throw new AppError(400, "Filter Update Failed !");
    }
  } catch (error: any) {
    next(error);
  }
};

// delete A Filter item
export const deleteAFilterInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const filter_id = req.body._id;
    // const existChildFilter: IChild_FilterInterface | null =
    //   await findAFilterInChild_FilterServices(filter_id);
    // if (existChildFilter) {
    //   throw new AppError(400, "This Filter is exist in Child Filter !");
    // }
    const existProduct: IProductInterface | null =
      await findAFilterInProductServices(filter_id);
    if (existProduct) {
      throw new AppError(400, "This Filter is exist in Products !");
    }
    const result: IFilterInterface | any = await deleteFilterServices(
      filter_id
    );
    if (result?.deletedCount > 0) {
      return sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Filter Delete successfully !",
      });
    } else {
      throw new AppError(400, "Filter delete failed !");
    }
  } catch (error) {
    next(error);
  }
};

// Update A Filter status for frontend
export const updateFilterStatusForFrontend: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<IFilterInterface | any> => {
  try {
    const { filter_status, _id } = req.body;
    const result: IFilterInterface | any =
      await updateFilterStatusForFrontendServices(filter_status, _id);
    if (result?.modifiedCount > 0) {
      return sendResponse<IFilterInterface>(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Filter Status Update Successfully !",
      });
    } else {
      throw new AppError(400, "Filter Status Update Failed !");
    }
  } catch (error: any) {
    next(error);
  }
};
