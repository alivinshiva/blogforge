import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPublishedPlatform {
  platform: string;
  url: string;
  publishedAt: Date;
}

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  content: string;
  htmlContent: string;
  excerpt: string;
  coverImage: string;
  tags: string[];
  author: mongoose.Types.ObjectId;
  status: "draft" | "published";
  publishedAt: Date | null;
  publishedPlatforms: IPublishedPlatform[];
  readTime: number;
  wordCount: number;
  views: number;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    slug: { type: String, required: true, unique: true, trim: true },
    content: { type: String, default: "" },
    htmlContent: { type: String, default: "" },
    excerpt: { type: String, default: "", maxlength: 500 },
    coverImage: { type: String, default: "" },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date, default: null },
    publishedPlatforms: [
      {
        platform: { type: String },
        url: { type: String },
        publishedAt: { type: Date, default: Date.now },
      },
    ],
    readTime: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        ret.id = (ret._id as { toString(): string }).toString();
        const author = ret.author as Record<string, unknown> | undefined;
        if (author && typeof author === "object" && author._id) {
          author.id = (author._id as { toString(): string }).toString();
          delete author._id;
          delete author.__v;
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

PostSchema.index({ slug: 1 });
PostSchema.index({ author: 1, status: 1 });
PostSchema.index({ status: 1, publishedAt: -1 });
PostSchema.index({ tags: 1 });
PostSchema.index({ title: "text", content: "text" });

// Calculate word count and read time before save
PostSchema.pre("save", function () {
  if (this.isModified("content")) {
    const text = this.content.replace(/<[^>]*>/g, "").trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    this.wordCount = words;
    this.readTime = Math.max(1, Math.ceil(words / 200));
  }
});

const Post: Model<IPost> = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema);
export default Post;
