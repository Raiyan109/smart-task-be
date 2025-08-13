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
exports.OrderControllers = exports.createOrder = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const order_service_1 = require("./order.service");
const http_status_1 = __importDefault(require("http-status"));
const user_model_1 = __importDefault(require("../User/user.model"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const generateOrderId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // Ensures a 4-digit number
};
const createOrder = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const order_id = generateOrderId();
        const { order_items, product_price, delivery_charge = 0, house_road_block, police_station, disctrict, user_name, user_phone, note, order_payment_method, order_shipping_method, order_shipping_days, } = req.body;
        let order_user_id;
        // 🔐 If user is logged in, get from token
        if ((_a = req.user) === null || _a === void 0 ? void 0 : _a._id) {
            order_user_id = req.user._id;
        }
        else if (user_phone && user_name) {
            // 👤 Guest user: create user account or fetch existing
            const existingUser = yield user_model_1.default.findOne({ user_phone });
            if (existingUser) {
                order_user_id = existingUser._id;
            }
            else {
                const newUser = yield user_model_1.default.create({
                    user_phone,
                    user_name,
                    user_status: 'active',
                    role: 'user',
                });
                order_user_id = newUser._id;
            }
        }
        else {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "User info missing (name/phone) for guest order");
        }
        const orderBody = {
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
        const result = yield order_service_1.OrderServices.createOrderService(orderBody);
        (0, sendResponse_1.default)(res, {
            success: true,
            statusCode: http_status_1.default.CREATED,
            message: 'Order created successfully',
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createOrder = createOrder;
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
const findDashboardOrders = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, searchTerm = '' } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    const result = yield order_service_1.OrderServices.findDashboardOrdersServices(limitNumber, skip, String(searchTerm || ''));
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
// Add to your order.controller.ts
const getDashboardMetrics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const metrics = yield order_service_1.OrderServices.getDashboardMetricsService();
        (0, sendResponse_1.default)(res, {
            success: true,
            statusCode: http_status_1.default.OK,
            message: 'Dashboard metrics fetched successfully',
            data: metrics
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            success: false,
            statusCode: http_status_1.default.NOT_FOUND,
            message: 'Error fetching dashboard metrics'
        });
    }
});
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
        // data: result,
    });
}));
exports.OrderControllers = {
    findOrdersByUserId,
    createOrder: exports.createOrder,
    cancelOrder,
    orderStatusUpdate,
    findDashboardOrders,
    findSingleOrder,
    getDashboardMetrics,
};
