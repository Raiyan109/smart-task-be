"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_routes_1 = require("../modules/Admin/admin.routes");
const user_route_1 = require("../modules/User/user.route");
const webSettings_route_1 = require("../modules/WebSettings/webSettings.route");
const banner_route_1 = require("../modules/Banner/banner.route");
const category_routes_1 = require("../modules/Category/category.routes");
const subcategory_routes_1 = require("../modules/Subcategory/subcategory.routes");
const product_routes_1 = require("../modules/Product/product.routes");
const address_route_1 = require("../modules/Address/address.route");
const order_route_1 = require("../modules/Order/order.route");
const attribute_route_1 = require("../modules/Attribute/attribute.route");
const about_route_1 = require("../modules/About/about.route");
const router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: '/auth',
        route: user_route_1.UserRoutes,
    },
    {
        path: '/admin',
        route: admin_routes_1.AdminRegRoutes,
    },
    {
        path: '/web-settings',
        route: webSettings_route_1.WebSettingsRoutes,
    },
    {
        path: '/banner',
        route: banner_route_1.BannerRoutes,
    },
    {
        path: '/category',
        route: category_routes_1.CategoryRoutes,
    },
    {
        path: '/subcategory',
        route: subcategory_routes_1.SubcategoryRoutes,
    },
    {
        path: '/attribute',
        route: attribute_route_1.AttributeRoutes,
    },
    {
        path: '/product',
        route: product_routes_1.ProductRoutes,
    },
    {
        path: '/address',
        route: address_route_1.AddressRoutes,
    },
    {
        path: '/order',
        route: order_route_1.OrderRoutes,
    },
    {
        path: '/about',
        route: about_route_1.AboutRoutes,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
