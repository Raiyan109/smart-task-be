import { Router } from 'express';
import { AdminRegRoutes } from '../modules/Admin/admin.routes';
import { UserRoutes } from '../modules/User/user.route';
import { WebSettingsRoutes } from '../modules/WebSettings/webSettings.route';
import { BannerRoutes } from '../modules/Banner/banner.route';
import { CategoryRoutes } from '../modules/Category/category.routes';
import { SubcategoryRoutes } from '../modules/Subcategory/subcategory.routes';
import { ProductRoutes } from '../modules/Product/product.routes';
import { AddressRoutes } from '../modules/Address/address.route';
import { OrderRoutes } from '../modules/Order/order.route';
import { AttributeRoutes } from '../modules/Attribute/attribute.route';
import { AboutRoutes } from '../modules/About/about.route';
import { PreOrderRoutes } from '../modules/PreOrder/preOrder.route';
import { BrandRoutes } from '../modules/Brand/brand.routes';
import { EMIRoutes } from '../modules/Emi/emi.route';
import { SpecificationRoutes } from '../modules/Specification/specification.routes';
import { FilterRoutes } from '../modules/Filter/filter.routes';
import { OfferRoutes } from '../modules/Offer/offer.route';
import { CouponRoutes } from '../modules/Coupon/coupon.route';



const router = Router();

const moduleRoutes = [
    {
        path: '/auth',
        route: UserRoutes,
    },
    {
        path: '/admin',
        route: AdminRegRoutes,
    },
    {
        path: '/web-settings',
        route: WebSettingsRoutes,
    },
    {
        path: '/banner',
        route: BannerRoutes,
    },
    {
        path: '/category',
        route: CategoryRoutes,
    },
    {
        path: '/brand',
        route: BrandRoutes,
    },
    {
        path: '/subcategory',
        route: SubcategoryRoutes,
    },
    {
        path: '/attribute',
        route: AttributeRoutes,
    },
    {
        path: '/specification',
        route: SpecificationRoutes,
    },
    {
        path: '/filter',
        route: FilterRoutes,
    },
    {
        path: '/product',
        route: ProductRoutes,
    },
    {
        path: '/address',
        route: AddressRoutes,
    },
    {
        path: '/order',
        route: OrderRoutes,
    },
    {
        path: '/about',
        route: AboutRoutes,
    },
    {
        path: '/pre-order',
        route: PreOrderRoutes,
    },
    {
        path: '/emi',
        route: EMIRoutes,
    },
    {
        path: '/offer',
        route: OfferRoutes,
    },
    {
        path: '/coupon',
        route: CouponRoutes,
    },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;