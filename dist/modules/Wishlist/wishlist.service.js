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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WishlistServices = void 0;
const wishlist_model_1 = require("./wishlist.model");
const checkAvailability_1 = require("../../utils/checkAvailability");
// CREATE Wishlist
const postWishlistService = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existingWishlist = yield wishlist_model_1.WishlistModel.findOne({ user_id: payload.user_id });
    if (existingWishlist) {
        const alreadyExists = existingWishlist.product_id.includes(payload.product_id);
        if (alreadyExists) {
            throw new Error('Product already in wishlist');
        }
        existingWishlist.product_id.push(payload.product_id);
        yield existingWishlist.save();
        return existingWishlist;
    }
    else {
        const newWishlist = yield wishlist_model_1.WishlistModel.create({
            user_id: payload.user_id,
            product_id: [payload.product_id],
        });
        return newWishlist;
    }
});
// GET Wishlist (by user ID)
const getWishlistService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield wishlist_model_1.WishlistModel.findOne({ user_id: userId }).populate('product_id');
    // const productsWithAvailability = result?.product_id.map(product => ({
    //     ...product,
    //     availability: checkProductAvailability(product as IProductInterface)
    // }))
    // console.log(productsWithAvailability);
    // const productsWithAvailability = result?.product_id.flatMap(productDoc => {
    //     const product = (productDoc as any).toObject(); // Convert from Mongoose doc to plain JS object
    //     return {
    //         ...product,
    //         availability: checkProductAvailability(product as IProductInterface)
    //     };
    // });
    // return productsWithAvailability;
    if (!result)
        return undefined;
    // Convert Mongoose doc to plain object
    const wishlist = result.toObject();
    // Replace product_id array with enriched version
    wishlist.product_id = wishlist.product_id.map((product) => {
        return Object.assign(Object.assign({}, product), { availability: (0, checkAvailability_1.checkProductAvailability)(product) });
    });
    return wishlist;
});
// UPDATE Wishlist (replace product list for a user)
const updateWishlistService = (userId, updatedData) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield wishlist_model_1.WishlistModel.findOneAndUpdate({ user_id: userId }, { $set: updatedData }, { new: true });
    return result;
});
// Remove Wishlist 
const removeFromWishlistService = (userId, productId) => __awaiter(void 0, void 0, void 0, function* () {
    const wishlist = yield wishlist_model_1.WishlistModel.findOne({ user_id: userId });
    if (!wishlist)
        throw new Error('Wishlist not found');
    wishlist.product_id = wishlist.product_id.filter((id) => id.toString() !== productId);
    yield wishlist.save();
    return wishlist;
});
exports.WishlistServices = {
    postWishlistService,
    getWishlistService,
    updateWishlistService,
    removeFromWishlistService,
};
