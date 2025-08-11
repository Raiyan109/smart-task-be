import express from "express";
import { OrderControllers } from "./order.controller";
import { auth } from "../../middlewares/auth";

const router = express.Router();

// Create, Update, Get Order
router
    .route("/")
    .post(OrderControllers.createOrder)

// Dashboard orders
router
    .route("/dashboard")
    .get(auth('admin'), OrderControllers.findDashboardOrders)

// GEt single orde
router.route('/:id').get(OrderControllers.findSingleOrder)

router.route("/user/:user_id")
    .get(OrderControllers.findOrdersByUserId)


// Cancel order
router.route("/cancel/:order_id").patch(auth('user'), OrderControllers.cancelOrder)

// Order status update
router.route("/status/:order_id").patch(auth('admin'), OrderControllers.orderStatusUpdate);

router.get(
    '/dashboard/metrics',
    auth('admin'),
    OrderControllers.getDashboardMetrics
);


export const OrderRoutes = router;