"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderControllers = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const order_service_1 = require("./order.service");
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../../config"));
const generateOrderId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // Ensures a 4-digit number
};
const createOrder = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const order_user_id = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const order_id = generateOrderId();
    const { order_details, order_tip = 0, order_payment_method, order_delivery_location, order_product_id } = req.body;
    // Extract necessary fields from order_details
    const { product_price, coupon_discount = 0, delivery_charge = 0, vat = 0, wallet_used = 0, demand_charge = 0, } = order_details;
    // Calculate VAT amount (as percentage of product_price)
    const vatAmount = product_price * (vat / 100);
    // Calculate total payable amount (backend authority!)
    const order_payable_amount = product_price -
        coupon_discount -
        wallet_used +
        delivery_charge +
        vatAmount +
        order_tip +
        demand_charge;
    const order_payment_transactionId = `TXN-${Date.now()}`;
    const orderBody = Object.assign(Object.assign({}, req.body), { order_id,
        order_user_id,
        order_payable_amount });
    const result = yield order_service_1.OrderServices.createOrderService(orderBody);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.CREATED,
        message: "Order created successfully",
        data: result,
    });
});
// Orders by user id
const findOrdersByUserId = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    const result = yield order_service_1.OrderServices.findOrdersByUserIdServices(user_id, limitNumber, skip);
    (0, sendResponse_1.default)(res, {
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
}));
// Dashboard orders
const findDashboardOrders = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, searchTerm = '', order_status, order_payment_status, order_payment_method } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    const filters = Object.assign(Object.assign(Object.assign({}, (order_status && { order_status: String(order_status) })), (order_payment_status && { order_payment_status: String(order_payment_status) })), (order_payment_method && { order_payment_method: String(order_payment_method) }));
    const result = yield order_service_1.OrderServices.findDashboardOrdersServices(limitNumber, skip, searchTerm, filters);
    (0, sendResponse_1.default)(res, {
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
}));
// get single product
const findSingleOrder = (0, catchAsync_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params; // Get all query parameters
    // Step 1: Fetch product using the service
    const order = yield order_service_1.OrderServices.findSingleOrderServices(id);
    // Step 2: Check if no data is found
    if (!order) {
        return (0, sendResponse_1.default)(res, {
            success: false,
            statusCode: http_status_1.default.NOT_FOUND,
            message: 'No data found.',
            data: [],
        });
    }
    // Step 4: Send the response
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: 'Single order retrieved successfully',
        data: order,
    });
}));
// Apply from wallet
const applyFromWallet = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const { totalAmount } = req.body;
    const result = yield order_service_1.OrderServices.applyFromWalletServices(userId, totalAmount || 0);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Applied from wallet successfully',
        data: result,
    });
}));
// Cancel order
const cancelOrder = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { order_id } = req.params;
    const result = yield order_service_1.OrderServices.cancelOrderService(order_id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Order canceled successfully',
        data: result,
    });
}));
// Order status update
const orderStatusUpdate = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const { order_id } = req.params;
    const { order_status, order_publisher_note, payment_status } = req.body;
    if (!order_status) {
        (0, sendResponse_1.default)(res, {
            statusCode: 400,
            success: false,
            message: 'Status is required',
        });
    }
    const result = yield order_service_1.OrderServices.orderStatusUpdateService(order_id, order_status, order_publisher_note, userId, payment_status);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Order status updated successfully',
        data: result,
    });
}));
// SSL Commerz payment success
const sslSuccess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(req.body, 'req.body from ssl success controller');
    console.log(req.params, 'req.params from ssl success controller');
    console.log(req.query, 'req.query from ssl success controller');
    try {
        const { order_id } = req.params;
        const transactionId = req.body.tran_id;
        const order_product_id = req.query.order_product_id;
        const cardIssuer = req.body.card_issuer || "N/A";
        const cardType = req.body.card_type || "N/A";
        const cardMethod = cardType.split("-")[0];
        // Mark order as paid
        const updatedOrder = yield order_service_1.OrderServices.updateOrderPaymentStatus(order_id, {
            order_payment_status: "paid",
            order_status: "processing",
            order_payment_transactionId: transactionId,
            order_payment_method: cardIssuer
        });
        // Redirect to frontend success page
        if (order_product_id) {
            return res.redirect(`${config_1.default.baseApiWebLocal}/payment-success?order_id=${order_id}&order_product_id=${order_product_id}`);
        }
        return res.redirect(`${config_1.default.baseApiWebLocal}/payment-success?order_id=${order_id}`);
    }
    catch (err) {
        next(err);
    }
});
// SSL Commerz payment fail
const sslFail = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { order_id } = req.params;
        // Mark order as failed
        yield order_service_1.OrderServices.updateOrderPaymentStatus(order_id, {
            order_payment_status: "failed",
            order_status: "canceled",
        });
        // Redirect to frontend failure page
        return res.redirect(`${config_1.default.baseApiWebLocal}/payment-fail?order_id=${order_id}`);
    }
    catch (err) {
        next(err);
    }
});
// Order update
const orderUpdate = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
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
    const result = yield order_service_1.OrderServices.orderUpdateService(order_id, /*productId, action, quantity*/ updates);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Order updated successfully',
        data: result,
    });
}));
exports.OrderControllers = {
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
};
