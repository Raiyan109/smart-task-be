import { Schema, model, Types } from "mongoose";
import { IEMI, IEMIBank } from "./emi.interface";

const EMIBankSchema = new Schema<IEMIBank>({
    bank_name: { type: String, required: true },
    is_online: { type: Boolean, required: true },
    min_transaction: { type: Number, default: 0 },
    emi_charges: { type: Schema.Types.Mixed, required: true }, // month: percentage
});

const EMISchema = new Schema<IEMI>({
    bank: { type: EMIBankSchema, required: true },
    bank_status: { type: String, enum: ["active", "in-active"], default: "active" },
}, { timestamps: true });

export const EMIModel = model<IEMI>("emis", EMISchema);
