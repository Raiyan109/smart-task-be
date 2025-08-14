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
exports.AttributeServices = void 0;
const attribute_model_1 = require("./attribute.model");
const QueryBuilder_1 = __importDefault(require("../../builder/QueryBuilder"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_1 = __importDefault(require("http-status"));
//create an attribute for category
const postAttributeServices = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const attributeData = yield attribute_model_1.AttributeModel.findOne({ attribute_name: payload.attribute_name, category_id: payload === null || payload === void 0 ? void 0 : payload.category_id });
    if (attributeData) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Attribute already exists!');
    }
    const result = attribute_model_1.AttributeModel.create(payload);
    return result;
});
//get all attributes info
const getAllAttributeServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    const modelQuery = attribute_model_1.AttributeModel.find({}, { attribute_name: 1, attribute_status: 1, attribute_values: 1 })
        // .populate('category_id')
        .sort({ _id: 1 });
    const query = new QueryBuilder_1.default(modelQuery, queryParams)
        .search(['attribute_name']) // Provide searchable fields
        // .filter()
        .sort()
        .paginate();
    // .fields();
    const totalCount = yield attribute_model_1.AttributeModel.countDocuments(query.modelQuery.getFilter());
    const result = yield query.modelQuery;
    return { result, totalCount };
});
//get all attributes info
const getAttributeByCategoryServices = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield attribute_model_1.AttributeModel.find({ category_id: categoryId }); // Change findById to find
    return result;
});
//get all attributes info for adding product
const getAttributeForAddProductServices = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield attribute_model_1.AttributeModel.find({ attribute_status: 'active' }); // Change findById to find
    return result;
});
//update an attribute
const updateAttributeServices = (_id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const attributeData = yield attribute_model_1.AttributeModel.findById(_id);
    if (!attributeData) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Attribute does not exist!');
    }
    // if (attributeData?.isDeleted === true) {
    //     throw new AppError(httpStatus.NOT_FOUND, 'Attribute deleted!');
    // }
    const result = yield attribute_model_1.AttributeModel.findByIdAndUpdate(_id, payload, {
        new: true,
        runValidators: true,
    });
    return result;
});
//delete an attribute
const deleteAttributeServices = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    const attributeData = yield attribute_model_1.AttributeModel.findById(_id);
    if (!attributeData) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Attribute does not exist!');
    }
    // if (attributeData?.isDeleted === true) {
    //     throw new AppError(httpStatus.NOT_FOUND, 'Attribute deleted!');
    // }
    const result = yield attribute_model_1.AttributeModel.deleteOne({ _id: _id }, {
        runValidators: true,
    });
    return result;
});
exports.AttributeServices = {
    postAttributeServices,
    getAllAttributeServices,
    updateAttributeServices,
    deleteAttributeServices,
    getAttributeByCategoryServices,
    getAttributeForAddProductServices
};
