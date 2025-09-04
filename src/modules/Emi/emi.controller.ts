import { Request, Response, NextFunction, RequestHandler } from "express";
import httpStatus from "http-status"; import { EMIServices } from "./emi.service";
import sendResponse from "../../utils/sendResponse";
;

const postEMI: RequestHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await EMIServices.postEMIService(req.body);
    return sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "EMI configuration created successfully",
        data: result,
    });
};

const getAllEMI: RequestHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await EMIServices.getAllEMIService();
    return sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "EMI configurations fetched successfully",
        data: result,
    });
};

const getEMIById: RequestHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await EMIServices.getEMIByIdService(req.params.id);
    return sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "EMI configuration fetched successfully",
        data: result,
    });
};

const updateEMI: RequestHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await EMIServices.updateEMIService(req.params.id, req.body);
    return sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "EMI configuration updated successfully",
        data: result,
    });
};

const deleteEMI: RequestHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await EMIServices.deleteEMIService(req.params.id);
    return sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "EMI configuration deleted successfully",
        data: result,
    });
};

export const EMIController = {
    postEMI,
    getAllEMI,
    getEMIById,
    updateEMI,
    deleteEMI,
};
