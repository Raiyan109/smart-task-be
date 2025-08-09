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
exports.AttributeControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const attribute_services_1 = require("./attribute.services");
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const postAttribute = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield attribute_services_1.AttributeServices.postAttributeServices(req.body);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute created successfully',
        data: result,
    });
}));
const getAllAttribute = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const { result, totalCount } = yield attribute_services_1.AttributeServices.getAllAttributeServices(query);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: 'Dashboard Attributes retrieved successfully',
        data: result,
        totalData: totalCount,
    });
}));
const getAttributeByCategory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { categoryId } = req.params;
    const result = yield attribute_services_1.AttributeServices.getAttributeByCategoryServices(categoryId);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: 'Attributes by category retrieved successfully',
        data: result,
    });
}));
const getAttributeForAddProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield attribute_services_1.AttributeServices.getAttributeForAddProductServices();
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: http_status_1.default.OK,
        message: 'Attributes for adding product retrieved successfully',
        data: result,
    });
}));
const updateAttribute = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const attribute_id = req.body._id;
    const result = yield attribute_services_1.AttributeServices.updateAttributeServices(attribute_id, req.body);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute updated successfully',
        data: result,
    });
}));
const deleteAttribute = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const attribute_id = req.body._id;
    const result = yield attribute_services_1.AttributeServices.deleteAttributeServices(attribute_id);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute deleted successfully',
        data: result,
    });
}));
exports.AttributeControllers = {
    postAttribute,
    getAllAttribute,
    updateAttribute,
    deleteAttribute,
    getAttributeByCategory,
    getAttributeForAddProduct
};
