import mongoose, { Types } from "mongoose";
import AppError from "../../errors/AppError";
import userModel from "../User/user.model";
import { IOrder } from "./order.interface";
import { OrderModel } from "./order.model";
import httpStatus from 'http-status';
import ProductModel from "../Product/product.model";
import VariationModel from "../Variation/variation.model";


const createOrderService = async (payload: IOrder): Promise<IOrder> => {
    const result = await OrderModel.create(payload);
    return result;
};


// find orders by user id
const findOrdersByUserIdServices = async (user_id: string, limit: number, skip: number) => {
    const orders = await OrderModel.find({ order_user_id: user_id })
        .populate('order_user_id')
        .populate("order_items._id", "product_name thumbnail_image")
        .populate("order_items.variation_id", "variation_name variation_image")
        .skip(skip)
        .limit(limit)
        .lean()

    const total = await OrderModel.countDocuments({ order_user_id: user_id });

    return {
        data: orders,
        total,
        page: Math.floor(skip / limit) + 1,
        limit
    };
};


// const findDashboardOrdersServices = async (
//     limit: number,
//     skip: number,
//     searchTerm: string,
//     filters: {
//         order_status?: string;
//         order_payment_status?: string;
//         order_payment_method?: string;
//     }
// ) => {
//     // Build the base query
//     let query = OrderModel.find({})
//         .populate([
//             {
//                 path: 'order_user_id',
//                 select: 'user_phone user_name'
//             }
//         ]);

//     // Add search functionality
//     // if (searchTerm) {
//     //     const searchRegex = new RegExp(searchTerm, 'i');
//     //     query = query.or([
//     //         { order_id: searchRegex },
//     //         { 'order_user_id.user_phone': searchRegex }
//     //     ]);
//     // }
//     if (searchTerm && searchTerm.trim() !== '') {
//         const searchRegex = new RegExp(searchTerm, 'i');
//         query = query.where({ order_id: searchRegex });
//     }

//     // Add filter functionality
//     const filterConditions: any = {};
//     if (filters.order_status) {
//         filterConditions.order_status = filters.order_status;
//     }
//     if (filters.order_payment_status) {
//         filterConditions.order_payment_status = filters.order_payment_status;
//     }
//     if (filters.order_payment_method) {
//         filterConditions.order_payment_method = filters.order_payment_method;
//     }

//     if (Object.keys(filterConditions).length > 0) {
//         query = query.where(filterConditions);
//     }

//     // Execute the query with pagination
//     const orders = await query
//         .sort({ createdAt: -1 }) // Sort by newest first
//         .skip(skip)
//         .limit(limit)
//         .lean();

//     // Get total count (with the same filters applied)
//     const totalQuery = OrderModel.find();
//     // if (searchTerm) {
//     //     const searchRegex = new RegExp(searchTerm, 'i');
//     //     totalQuery.or([
//     //         { order_id: searchRegex },
//     //         { 'order_user_id.user_phone': searchRegex }
//     //     ]);
//     // }
//     if (searchTerm && searchTerm.trim() !== '') {
//         const searchRegex = new RegExp(searchTerm, 'i');
//         totalQuery.where({ order_id: searchRegex });
//     }

//     if (Object.keys(filterConditions).length > 0) {
//         totalQuery.where(filterConditions);
//     }
//     const total = await totalQuery.countDocuments();

//     return {
//         data: orders,
//         total,
//         page: Math.floor(skip / limit) + 1,
//         limit
//     };
// };

// find single order
const findDashboardOrdersServices = async (
    limit: number,
    skip: number,
    searchTerm: string
) => {
    // Search logic - adjust fields as needed (e.g., orderId, customerName)
    const searchQuery = {
        $or: [
            { order_id: { $regex: searchTerm, $options: "i" } },
        ],
    };

    const [orders, total] = await Promise.all([
        OrderModel.find(searchQuery)
            .populate('order_user_id', 'user_name user_phone')
            .populate("order_items._id", "product_name thumbnail_image")
            .populate("order_items.variation_id", "variation_name variation_image")
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }),
        OrderModel.countDocuments(searchQuery),
    ]);

    return {
        data: orders,
        total,
        page: Math.floor(skip / limit) + 1,
        limit
    };
};


const findSingleOrderServices = async (id: string) => {
    const order = await OrderModel.findOne({ order_id: id })
        .populate('order_user_id', 'user_name user_phone')
        .populate('order_items._id', 'product_name')
        .populate('order_items.variation_id')
    // .select("-__v")
    // .lean(); // Use .lean() to return a plain JavaScript object

    if (!order) {
        throw new AppError(404, "Order Not Found !");
    }

    return order
}

// Add this to your existing order services
const getDashboardMetricsService = async () => {
    // Total orders count
    const totalOrders = await OrderModel.countDocuments();

    // Orders from previous period (last 30 days)
    const previousPeriodStart = new Date();
    previousPeriodStart.setDate(previousPeriodStart.getDate() - 30);

    const previousPeriodOrders = await OrderModel.countDocuments({
        createdAt: { $gte: previousPeriodStart }
    });

    // Calculate growth percentage
    const orderGrowthPercentage = previousPeriodOrders > 0
        ? ((totalOrders - previousPeriodOrders) / previousPeriodOrders) * 100
        : 100;

    // Total customers count
    const totalCustomers = await userModel.countDocuments({ role: 'user' });

    // Customers from previous period
    const previousPeriodCustomers = await userModel.countDocuments({
        role: 'user',
        createdAt: { $gte: previousPeriodStart }
    });

    // Calculate customer growth
    const customerGrowthPercentage = previousPeriodCustomers > 0
        ? ((totalCustomers - previousPeriodCustomers) / previousPeriodCustomers) * 100
        : 100;

    return {
        totalOrders,
        orderGrowthPercentage,
        totalCustomers,
        customerGrowthPercentage
    };
};

// src/app/modules/order/order.service.ts
const findRecentOrdersServices = async (limit: number = 5) => {
    const orders = await OrderModel.find()
        .select('')
        .sort({ createdAt: -1 }) // Newest first
        .limit(limit)
        .lean();

    return {
        data: orders,
        total: orders.length,
    };
};

// User cancel order
const cancelOrderService = async (orderId: string) => {
    console.log(`Cancelling order with ID: ${orderId}`);

    const order = await OrderModel.findById(orderId);
    if (!order) {
        throw new AppError(httpStatus.NOT_FOUND, 'Order not found');
    }
    if (order.order_status === 'delivered') {
        throw new AppError(httpStatus.BAD_REQUEST, 'Cannot cancel a delivered order');
    }
    order.order_status = 'canceled';
    await order.save();
    return order;
}

// Admin order status update without transaction
// const orderStatusUpdateService = async (orderId: string, status: "pending" | "processing" | "on-the-way" | "delivered" | "canceled", order_publisher_note: string, userId: string, payment_status: string) => {

//     const adminId = new Types.ObjectId(userId);
//     const order = await OrderModel.findById(orderId);
//     console.log(order, 'order from order service status update');


//     if (!order) {
//         throw new AppError(httpStatus.NOT_FOUND, 'Order not found');
//     }

//     order.order_status = status;
//     order.order_publisher_note = order_publisher_note;
//     order.order_publisher_id = adminId;
//     order.order_payment_status = payment_status;
//     if (status === 'delivered') {
//         const order = await OrderModel.findById(orderId).populate('order_items._id').lean();
//         if (!order) {
//             throw new AppError(httpStatus.NOT_FOUND, 'Order not found');
//         }
//         const productOrderCount = order.order_items.filter(async item => {
//             const productId = item._id;
//             const product = await ProductModel.findById(productId).lean();
//             const combo = await ComboModel.findById(productId).lean();
//             if (!product && !combo) {
//                 throw new AppError(httpStatus.NOT_FOUND, `Product with ID ${productId} not found`);
//             }
//             if (product) {
//                 product.product_order_count = (product.product_order_count || 0) + item.quantity;
//             }
//             // await ProductModel.findByIdAndUpdate(productId, { product_order_count: product.product_order_count }, { new: true });  
//             await ProductModel.findByIdAndUpdate(productId, { $inc: { product_order_count: 1, product_quantity: -item.quantity } }, { new: true });
//             return productId;
//         });

//         await OrderModel.findByIdAndUpdate(orderId, {
//             order_payment_status: 'paid'
//         })
//     }

//     // If status is rejected, re add the wallet used if exists
//     if (status === 'canceled' && order.order_details.wallet_used) {
//         const userId = order.order_user_id
//         const reAddTheWallet = await userModel.findOneAndUpdate(
//             { _id: userId },
//             {
//                 $inc: { user_wallet_amount: order.order_details.wallet_used }
//             })
//         console.log(reAddTheWallet, 'reAddTheWallet');

//     }
//     await order.save();
//     return order;
// }

// Admin order status update with transaction
const orderStatusUpdateService = async (
    orderId: string,
    status: "pending" | "on-the-way" | "delivered" | "canceled",
    order_publisher_note: string,
    userId: string,
    payment_status: string
) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const adminId = new Types.ObjectId(userId);
        const order = await OrderModel.findById(orderId).session(session);

        if (!order) {
            throw new AppError(httpStatus.NOT_FOUND, 'Order not found');
        }

        // Update order fields
        order.order_status = status;
        order.order_publisher_note = order_publisher_note;
        order.order_publisher_id = adminId;
        order.order_payment_status = payment_status;
        await order.save({ session });

        if (status === 'delivered') {
            const populatedOrder = await OrderModel.findById(orderId)
                .populate('order_items._id')
                .lean()
                .session(session);

            if (!populatedOrder) {
                throw new AppError(httpStatus.NOT_FOUND, 'Order not found');
            }

            // Process each product update in parallel
            await Promise.all(populatedOrder.order_items.map(async (item) => {
                const productId = item._id;
                const [product] = await Promise.all([
                    ProductModel.findById(productId).session(session).lean(),

                ]);

                if (!product) {
                    throw new AppError(httpStatus.NOT_FOUND, `Product with ID ${productId} not found`);
                }

                // if (product) {
                //     // await ProductModel.findByIdAndUpdate(
                //     //     productId,
                //     //     {
                //     //         $inc: {
                //     //             product_order_count: 1,
                //     //             product_quantity: -item.quantity
                //     //         }
                //     //     },
                //     //     { new: true, session }
                //     // );
                //     const update: any = {
                //         $inc: { product_order_count: 1 },
                //     };

                //     if (typeof product.product_quantity === "number") {
                //         update.$inc.product_quantity = -item.quantity;
                //     } else {
                //         // If product_quantity is null or not a number, set it to the negative quantity
                //         // update.$set = {
                //         //     product_quantity: -item.quantity,
                //         // };
                //     }

                //     await ProductModel.findByIdAndUpdate(productId, update, {
                //         new: true,
                //         session,
                //     });
                // }
                // Increase order count for the product
                const baseUpdate: any = { $inc: { product_order_count: 1 } };

                if (product.is_variation) {
                    // Product has variations → decrease variation quantity
                    const variation = await VariationModel.findOne({
                        product_id: productId,
                        // _id: item.variation_id // Assuming you store the variation ID in the order item
                    }).session(session);

                    if (!variation) {
                        throw new AppError(httpStatus.NOT_FOUND, `Variation for product ${productId} not found`);
                    }

                    await VariationModel.findByIdAndUpdate(
                        variation._id,
                        { $inc: { variation_quantity: -item.quantity } },
                        { session }
                    );
                } else {
                    // No variation → decrease product quantity
                    if (typeof product.product_quantity === "number") {
                        baseUpdate.$inc.product_quantity = -item.quantity;
                    } else {
                        baseUpdate.$set = { product_quantity: -item.quantity };
                    }

                    await ProductModel.findByIdAndUpdate(productId, baseUpdate, {
                        new: true,
                        session,
                    });
                }
            }));

            await OrderModel.findByIdAndUpdate(
                orderId,
                { order_payment_status: 'paid' },
                { session }
            );
        }


        await session.commitTransaction();
        return order;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};


// Admin payment status update
const updateOrderPaymentStatus = async (orderId: string, updateData: Partial<IOrder>) => {
    return OrderModel.findOneAndUpdate(
        { order_id: orderId },
        { $set: updateData },
        { new: true }
    );
};


export const OrderServices = {
    findOrdersByUserIdServices,
    createOrderService,
    cancelOrderService,
    orderStatusUpdateService,
    updateOrderPaymentStatus,
    findDashboardOrdersServices,
    findSingleOrderServices,
    getDashboardMetricsService,
}