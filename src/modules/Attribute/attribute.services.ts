
import { IAttribute } from "./attribute.interface";
import { AttributeModel } from "./attribute.model";
import QueryBuilder from "../../builder/QueryBuilder";
import AppError from "../../errors/AppError";
import httpStatus from 'http-status';


//create an attribute for category
const postAttributeServices = async (payload: IAttribute) => {

    const attributeData = await AttributeModel.findOne({ attribute_name: payload.attribute_name, category_id: payload?.category_id })

    if (attributeData) {
        throw new AppError(httpStatus.BAD_REQUEST, 'Attribute already exists!');
    }

    const result = AttributeModel.create(payload);
    return result;
};

//get all attributes info
const getAllAttributeServices = async (queryParams: Record<string, unknown>) => {
    const modelQuery = AttributeModel.find({}, { attribute_name: 1, attribute_status: 1, attribute_values: 1, category_id: 1 })
        .populate('category_id', 'category_name')
        .sort({ _id: 1 });

    const query = new QueryBuilder(modelQuery, queryParams)
        .search(['attribute_name']) // Provide searchable fields
        // .filter()
        .sort()
        .paginate()
    // .fields();

    const totalCount = await AttributeModel.countDocuments(query.modelQuery.getFilter());

    const result = await query.modelQuery;

    return { result, totalCount };
};

//get all attributes info
const getAttributeByCategoryServices = async (categoryId: string) => {
    const result = await AttributeModel.find(
        { category_id: categoryId, attribute_status: "active" },
        { attribute_name: 1, attribute_values: 1 } // only necessary fields
    ).lean();

    return result.map(attr => ({
        _id: attr._id,
        name: attr.attribute_name,
        values: attr.attribute_values
            .filter(v => v.attribute_value_status === "active")
            .map(v => ({
                // id: v._id,
                name: v.attribute_value_name
            }))
    }));
};


//get all attributes info for adding product
const getAttributeForAddProductServices = async () => {
    const result = await AttributeModel.find({ attribute_status: 'active' }); // Change findById to find
    return result;
}

//update an attribute
const updateAttributeServices = async (_id: string, payload: Partial<IAttribute>) => {
    const attributeData = await AttributeModel.findById(_id);

    if (!attributeData) {
        throw new AppError(httpStatus.NOT_FOUND, 'Attribute does not exist!');
    }

    // if (attributeData?.isDeleted === true) {
    //     throw new AppError(httpStatus.NOT_FOUND, 'Attribute deleted!');
    // }

    const result = await AttributeModel.findByIdAndUpdate(_id, payload, {
        new: true,
        runValidators: true,
    });
    return result;
};

//delete an attribute
const deleteAttributeServices = async (_id: string) => {
    const attributeData = await AttributeModel.findById(_id);

    if (!attributeData) {
        throw new AppError(httpStatus.NOT_FOUND, 'Attribute does not exist!');
    }

    // if (attributeData?.isDeleted === true) {
    //     throw new AppError(httpStatus.NOT_FOUND, 'Attribute deleted!');
    // }

    const result = await AttributeModel.deleteOne(
        { _id: _id },
        {
            runValidators: true,
        }
    );
    return result;
};


export const AttributeServices = {
    postAttributeServices,
    getAllAttributeServices,
    updateAttributeServices,
    deleteAttributeServices,
    getAttributeByCategoryServices,
    getAttributeForAddProductServices
}