import { IEMI } from "./emi.interface";
import { EMIModel } from "./emi.model";

const postEMIService = async (payload: IEMI): Promise<IEMI> => {
    const result = await EMIModel.create(payload);
    return result;
};

const getAllEMIService = async (): Promise<IEMI[]> => {
    const result = await EMIModel.find();
    return result;
};

const getEMIByIdService = async (id: string): Promise<IEMI | null> => {
    const result = await EMIModel.findById(id);
    return result;
};

const updateEMIService = async (id: string, payload: Partial<IEMI>): Promise<IEMI | null> => {
    const result = await EMIModel.findByIdAndUpdate(id, payload, { new: true });
    return result;
};

const deleteEMIService = async (id: string): Promise<IEMI | null> => {
    const result = await EMIModel.findByIdAndDelete(id);
    return result;
};

export const EMIServices = {
    postEMIService,
    getAllEMIService,
    getEMIByIdService,
    updateEMIService,
    deleteEMIService,
};  
