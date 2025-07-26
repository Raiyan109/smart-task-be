import httpStatus from 'http-status';
import { AttributeServices } from './attribute.services';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';


const postAttribute = catchAsync(async (req, res) => {
    const result = await AttributeServices.postAttributeServices(req.body);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute created successfully',
        data: result,
    });
});

const getAllAttribute = catchAsync(async (req, res) => {
    const query = req.query

    const { result, totalCount } = await AttributeServices.getAllAttributeServices(query);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: 'Dashboard Attributes retrieved successfully',
        data: result,
        totalData: totalCount,
    });

});


const getAttributeByCategory = catchAsync(async (req, res) => {
    const { categoryId } = req.params;
    const result = await AttributeServices.getAttributeByCategoryServices(categoryId)
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: 'Attributes by category retrieved successfully',
        data: result,
    });
})


const getAttributeForAddProduct = catchAsync(async (req, res) => {
    const result = await AttributeServices.getAttributeForAddProductServices()
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: 'Attributes for adding product retrieved successfully',
        data: result,
    });
})

const updateAttribute = catchAsync(async (req, res) => {
    const attribute_id = req.body._id;

    const result = await AttributeServices.updateAttributeServices(attribute_id, req.body);
    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute updated successfully',
        data: result,
    });
});

const deleteAttribute = catchAsync(async (req, res) => {
    const attribute_id = req.body._id;

    const result = await AttributeServices.deleteAttributeServices(attribute_id);
    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: 'Attribute deleted successfully',
        data: result,
    });
});

export const AttributeControllers = {
    postAttribute,
    getAllAttribute,
    updateAttribute,
    deleteAttribute,
    getAttributeByCategory,
    getAttributeForAddProduct
}