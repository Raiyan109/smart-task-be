import { NextFunction, Request, RequestHandler, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { OrderServices } from "./order.service";
import { IOrder } from "./order.interface";
import httpStatus from "http-status";
import { AddressModel } from "../Address/address.model";
import SSLCommerzPayment from "sslcommerz-lts";
import config from "../../config";
import userModel from "../User/user.model";
import { hashPassword } from "../../helpers/hashHelper";
import AppError from "../../errors/AppError";

const generateOrderId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // Ensures a 4-digit number
};

export const createOrder = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const order_id = generateOrderId();
        const {
            order_items,
            product_price,
            delivery_charge = 0,
            house_road_block,
            police_station,
            disctrict,
            user_name,
            user_phone,
            note,
            order_payment_method,
            order_shipping_method,
            order_shipping_days,
        } = req.body;

        let order_user_id;

        // 🔐 If user is logged in, get from token
        if (req.user?._id) {
            order_user_id = req.user._id;
        } else if (user_phone && user_name) {
            // 👤 Guest user: create user account or fetch existing
            const existingUser = await userModel.findOne({ user_phone });

            if (existingUser) {
                order_user_id = existingUser._id;
            } else {
                const newUser = await userModel.create({
                    user_phone,
                    user_name,
                    user_status: 'active',
                    role: 'user',
                });

                order_user_id = newUser._id;
            }
        } else {
            throw new AppError(httpStatus.BAD_REQUEST, "User info missing (name/phone) for guest order");
        }

        const orderBody: IOrder = {
            order_id,
            order_user_id,
            order_status: 'pending',
            order_payment_method: order_payment_method || 'cash-on-delivery',
            order_payment_status: 'unpaid',
            order_shipping_method: order_shipping_method || 'inside-dhaka',
            order_shipping_days: order_shipping_days || '2',
            order_items,

            // Order details
            product_price,
            delivery_charge,

            // Personal Info
            house_road_block,
            police_station,
            disctrict,
            user_name,
            user_phone,

            note,
        };

        const result = await OrderServices.createOrderService(orderBody);

        sendResponse<IOrder>(res, {
            success: true,
            statusCode: httpStatus.CREATED,
            message: 'Order created successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

// Orders by user id
const findOrdersByUserId = catchAsync(async (req, res) => {
    const { user_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const result = await OrderServices.findOrdersByUserIdServices(user_id, limitNumber, skip)

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Orders by user id retrieved successfully',
        data: result.data,
        totalData: result.total,
        pagination: {
            currentPage: result.page,
            limit: result.limit,
            totalPage: Math.ceil(result.total / result.limit),
        }
    });
});

// Dashboard orders
// const findDashboardOrders = catchAsync(async (req, res) => {
//     const { page = 1, limit = 10, searchTerm = '', order_status,
//         order_payment_status,
//         order_payment_method } = req.query;
//         console.log('req.query >>>>>>>>>', req.query);
//     const pageNumber = Number(page);
//     const limitNumber = Number(limit);
//     const skip = (pageNumber - 1) * limitNumber;

//     const filters = {
//         ...(order_status && { order_status: String(order_status) }),
//         ...(order_payment_status && { order_payment_status: String(order_payment_status) }),
//         ...(order_payment_method && { order_payment_method: String(order_payment_method) })
//     };

//     const result = await OrderServices.findDashboardOrdersServices(limitNumber, skip, searchTerm as '', filters)

//     sendResponse(res, {
//         statusCode: 200,
//         success: true,
//         message: 'Dashboard orders retrieved successfully',
//         data: result.data,
//         totalData: result.total,
//         pagination: {
//             currentPage: result.page,
//             limit: result.limit,
//             totalPage: Math.ceil(result.total / result.limit),
//         }
//     });
// });
const findDashboardOrders = catchAsync(async (req, res) => {
    const { page = 1, limit = 10, searchTerm = '' } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const result = await OrderServices.findDashboardOrdersServices(
        limitNumber,
        skip,
        String(searchTerm || '')
    );

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Dashboard orders retrieved successfully',
        data: result.data,
        totalData: result.total,
        pagination: {
            currentPage: result.page,
            limit: result.limit,
            totalPage: Math.ceil(result.total / result.limit),
        }
    });
});


// get single product
const findSingleOrder = catchAsync(async (req, res, next: NextFunction) => {
    const { id } = req.params; // Get all query parameters

    // Step 1: Fetch product using the service
    const order = await OrderServices.findSingleOrderServices(id);

    // Step 2: Check if no data is found
    if (!order) {
        return sendResponse(res, {
            success: false,
            statusCode: httpStatus.NOT_FOUND,
            message: 'No data found.',
            data: [],
        });
    }

    // Step 4: Send the response
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: 'Single order retrieved successfully',
        data: order,
    });
});

// Add to your order.controller.ts
const getDashboardMetrics = async (req: Request, res: Response) => {
    try {
        const metrics = await OrderServices.getDashboardMetricsService();

        sendResponse(res, {
            success: true,
            statusCode: httpStatus.OK,
            message: 'Dashboard metrics fetched successfully',
            data: metrics
        });
    } catch (error) {
        sendResponse(res, {
            success: false,
            statusCode: httpStatus.NOT_FOUND,
            message: 'Error fetching dashboard metrics'
        });
    }
};


// Cancel order
const cancelOrder = catchAsync(async (req, res) => {
    const { order_id } = req.params;
    const result = await OrderServices.cancelOrderService(order_id);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order canceled successfully',
        data: result,
    });
})

// Order status update
const orderStatusUpdate = catchAsync(async (req, res) => {
    const userId = req.user?._id;
    const { order_id } = req.params;
    const { order_status, order_publisher_note, payment_status } = req.body;

    if (!order_status) {
        sendResponse(res, {
            statusCode: 400,
            success: false,
            message: 'Status is required',
        });
    }

    const result = await OrderServices.orderStatusUpdateService(order_id, order_status, order_publisher_note, userId, payment_status);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order status updated successfully',
        // data: result,
    });
})



export const OrderControllers = {
    findOrdersByUserId,
    createOrder,
    cancelOrder,
    orderStatusUpdate,
    findDashboardOrders,
    findSingleOrder,
    getDashboardMetrics,
}