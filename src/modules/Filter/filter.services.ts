
import { IProductInterface } from "../Product/product.interface";
import ProductModel from "../Product/product.model";
import { IFilterInterface, filterSearchableField } from "./filter.interface";
import FilterModel from "./filter.model";

// Find A Filter
export const findAFilterServices = async (
  filter_slug: string,
  category_id: string,
  sub_category_id: string,
  specification_id: string
): Promise<IFilterInterface | null> => {
  const findFilter = await FilterModel.findOne({
    $and: [
      { filter_slug: filter_slug },
      { category_id: category_id },
      { sub_category_id: sub_category_id },
      { specification_id: specification_id },
    ],
  });
  return findFilter;
};

// Find A Filter serial
export const findAFilterSerialServices = async (
  filter_serial: number,
  category_id: string,
  sub_category_id: string,
  specification_id: string,
): Promise<IFilterInterface | null> => {
  const findFilter = await FilterModel.findOne({
    $and: [
      { filter_serial: filter_serial },
      { category_id: category_id },
      { sub_category_id: sub_category_id },
      { specification_id: specification_id },
    ],
  });
  return findFilter;
};

// Create A Filter
export const postFilterServices = async (
  data: IFilterInterface
): Promise<IFilterInterface | {}> => {
  const createFilter = await FilterModel.create(data);
  return createFilter;
};

// Find Filter
export const findAllFilterServices = async (
  limit: number,
  skip: number,
  searchTerm: any
): Promise<IFilterInterface[]> => {
  const andCondition = [];
  if (searchTerm) {
    andCondition.push({
      $or: filterSearchableField.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }
  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
  const findFilter = await FilterModel.find(whereCondition)
    .populate(["category_id", "specification_id", "sub_category_id"])
    .sort({ _id: -1 })
    .skip(skip)
    .limit(limit)
    .select("-__v");
  return findFilter;
};

// Update a Filter
export const updateFilterServices = async (
  data: IFilterInterface,
  _id: string
): Promise<IFilterInterface | any> => {
  const updateFilterInfo: IFilterInterface | null = await FilterModel.findOne({
    _id: _id,
  });
  if (!updateFilterInfo) {
    return {};
  }
  const Filter = await FilterModel.updateOne(updateFilterInfo, data, {
    runValidators: true,
  });
  return Filter;
};

// Update a Filter status for frontend filter show
export const updateFilterStatusForFrontendServices = async (
  filter_status: string,
  _id: string
): Promise<IFilterInterface | any> => {
  const updateFilterInfo: IFilterInterface | null = await FilterModel.findOne({
    _id: _id,
  });
  if (!updateFilterInfo) {
    return {};
  }
  const Filter = await FilterModel.updateOne(
    { _id: _id },
    { filter_status: filter_status },
    {
      runValidators: true,
    }
  );
  return Filter;
};

// Delete operation start here

// Find A Filter in child filter
// export const findAFilterInChild_FilterServices = async (
//   filter_id: string
// ): Promise<IChild_FilterInterface | null> => {
//   const findFilter = await Child_FilterModel.findOne({ filter_id: filter_id });
//   return findFilter;
// };

// Find A Filter in product
export const findAFilterInProductServices = async (
  filter_id: string
): Promise<IProductInterface | null> => {
  const findFilter = await ProductModel.findOne({
    $or: [
      { "filters.filter_id": filter_id },
      {
        "specifications.specification_details.specification_details_id":
          filter_id,
      },
    ],
  });
  return findFilter;
};

// Delete a Filter
export const deleteFilterServices = async (
  _id: string
): Promise<IFilterInterface | any> => {
  const Filter = await FilterModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return Filter;
};
