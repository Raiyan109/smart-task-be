import { NextFunction, Request, RequestHandler, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { OrderServices } from "./order.service";
import { IOrder } from "./order.interface";
import httpStatus from "http-status";
import { AddressModel } from "../Address/address.model";
import SSLCommerzPayment from "sslcommerz-lts";
import config from "../../config";

const generateOrderId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // Ensures a 4-digit number
};

const createOrder: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const order_user_id = req.user?._id
    const order_id = generateOrderId();
    const {
        order_details,
        order_tip = 0,
        order_payment_method,
        order_delivery_location,
        order_product_id
    } = req.body;

    // Extract necessary fields from order_details
    const {
        product_price,
        coupon_discount = 0,
        delivery_charge = 0,
        vat = 0,
        wallet_used = 0,
        demand_charge = 0,
    } = order_details;

    // Calculate VAT amount (as percentage of product_price)
    const vatAmount = product_price * (vat / 100);

    // Calculate total payable amount (backend authority!)
    const order_payable_amount =
        product_price -
        coupon_discount -
        wallet_used +
        delivery_charge +
        vatAmount +
        order_tip +
        demand_charge;

    const order_payment_transactionId = `TXN-${Date.now()}`;

    const orderBody: any = {
        ...req.body,
        order_id,
        order_user_id,
        order_payable_amount,
    };

   

    const result = await OrderServices.createOrderService(orderBody);

    sendResponse<IOrder>(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "Order created successfully",
        data: result,
    });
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
const findDashboardOrders = catchAsync(async (req, res) => {
    const { page = 1, limit = 10, searchTerm = '', order_status,
        order_payment_status,
        order_payment_method } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const filters = {
        ...(order_status && { order_status: String(order_status) }),
        ...(order_payment_status && { order_payment_status: String(order_payment_status) }),
        ...(order_payment_method && { order_payment_method: String(order_payment_method) })
    };

    const result = await OrderServices.findDashboardOrdersServices(limitNumber, skip, searchTerm as '', filters)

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

// Apply from wallet
const applyFromWallet = catchAsync(async (req, res) => {
    const userId = req.user?._id;
    const { totalAmount } = req.body;
    const result = await OrderServices.applyFromWalletServices(userId, totalAmount || 0);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Applied from wallet successfully',
        data: result,
    });
});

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
        data: result,
    });
})

// SSL Commerz payment success
const sslSuccess = async (req: Request, res: Response, next: NextFunction) => {
    console.log(req.body, 'req.body from ssl success controller');
    console.log(req.params, 'req.params from ssl success controller');
    console.log(req.query, 'req.query from ssl success controller');

    try {
        const { order_id } = req.params;
        const transactionId = req.body.tran_id;
        const order_product_id = req.query.order_product_id;
        const cardIssuer = req.body.card_issuer || "N/A";
        const cardType = req.body.card_type || "N/A";

        const cardMethod = cardType.split("-")[0]

        // Mark order as paid
        const updatedOrder = await OrderServices.updateOrderPaymentStatus(order_id, {
            order_payment_status: "paid",
            order_status: "processing",
            order_payment_transactionId: transactionId,
            order_payment_method: cardIssuer
        });

        // Redirect to frontend success page
        if (order_product_id) {
            return res.redirect(`${config.baseApiWebLocal}/payment-success?order_id=${order_id}&order_product_id=${order_product_id}`);
        }
        return res.redirect(`${config.baseApiWebLocal}/payment-success?order_id=${order_id}`);

    } catch (err) {
        next(err);
    }
};

// SSL Commerz payment fail
const sslFail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { order_id } = req.params;

        // Mark order as failed
        await OrderServices.updateOrderPaymentStatus(order_id, {
            order_payment_status: "failed",
            order_status: "canceled",
        });

        // Redirect to frontend failure page
        return res.redirect(`${config.baseApiWebLocal}/payment-fail?order_id=${order_id}`);
    } catch (err) {
        next(err);
    }
};

// Order update
const orderUpdate = catchAsync(async (req, res) => {
    const userId = req.user?._id;
    const { order_id } = req.params;
    //const { productId, action, quantity } = req.body;

    const updates = req.body; // this is now an array
    

    // console.log('updates >>>>>>>>>', updates);
    // console.log('productId >>>>>>>>>', productId);

    // Validate action
    // if (!['decrease', 'remove'].includes(action)) {
    //     throw new Error('Invalid action. Must be "decrease" or "remove"');
    // }

    if (!Array.isArray(updates)) {
        throw new Error("Invalid payload. Expected an array of update actions.");
    }

    // // Validate quantity if action is decrease
    // if (action === 'decrease' && (!quantity || quantity <= 0)) {
    //     throw new Error('Quantity must be a positive number for decrease action');
    // }

    const result = await OrderServices.orderUpdateService(order_id, /*productId, action, quantity*/ updates);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order updated successfully',
        data: result,
    });
})

export const OrderControllers = {
    findOrdersByUserId,
    createOrder,
    applyFromWallet,
    cancelOrder,
    orderStatusUpdate,
    sslSuccess,
    sslFail,
    findDashboardOrders,
    findSingleOrder,
    orderUpdate,

}