import mongoose, { Schema, Document, Types } from "mongoose";

export interface IUserDocument extends Document {
  user_name?: string;
  user_phone?: string;
  user_password?: string;
  user_status: "active" | "in-active";

  teams: Types.ObjectId[];
}

const UserSchema: Schema = new Schema<IUserDocument>(
  {
    user_name: { type: String, required: true },
    user_phone: { type: String, required: true, unique: true },
    user_password: { type: String, required: true },
    teams: [{ type: Schema.Types.ObjectId, ref: "teams" }],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUserDocument>("users", UserSchema);
