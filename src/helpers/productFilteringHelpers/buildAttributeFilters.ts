import { PipelineStage } from "mongoose";

export const buildAttributeFilters = (queryParams: Record<string, any>): PipelineStage[] => {
    const knownKeys = ['slug', 'availability', 'min_price', 'max_price', 'sort_by', 'page', 'limit'];
    const attributes: Record<string, string[]> = {};

    for (const [key, value] of Object.entries(queryParams)) {
        if (!knownKeys.includes(key)) {
            attributes[key] = Array.isArray(value) ? value : (value as string).split(',');
        }
    }

    const filters = Object.entries(attributes).map(([attrName, attrValues]) => ({
        attributes_details: {
            $elemMatch: {
                attribute_name: attrName,
                attribute_values: { $elemMatch: { attribute_value_name: { $in: attrValues } } }
            }
        }
    }));

    return filters.length > 0 ? [{ $match: { $and: filters } }] : [];
};
