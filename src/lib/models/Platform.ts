import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPlatform extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  platform: "medium" | "devto" | "hashnode" | "wordpress" | "twitter" | "linkedin";
  apiKey: string; // Encrypted at rest
  baseUrl: string;
  username: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PlatformSchema = new Schema<IPlatform>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    platform: {
      type: String,
      required: true,
      enum: ["medium", "devto", "hashnode", "wordpress", "twitter", "linkedin"],
    },
    apiKey: { type: String, default: "" },
    baseUrl: { type: String, default: "" },
    username: { type: String, default: "" },
    enabled: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        ret.id = (ret._id as { toString(): string }).toString();
        delete ret._id;
        delete ret.__v;
        // Mask the API key in responses
        if (ret.apiKey && typeof ret.apiKey === "string") {
          ret.apiKey = ret.apiKey.slice(0, 8) + "..." + ret.apiKey.slice(-4);
          ret.hasApiKey = true;
        } else {
          ret.hasApiKey = false;
        }
        return ret;
      },
    },
  }
);

PlatformSchema.index({ user: 1, platform: 1 }, { unique: true });

const Platform: Model<IPlatform> =
  mongoose.models.Platform || mongoose.model<IPlatform>("Platform", PlatformSchema);
export default Platform;
