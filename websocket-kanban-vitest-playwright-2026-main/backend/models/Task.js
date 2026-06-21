import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    column: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Low",
    },
    category: {
      type: String,
      enum: ["Bug", "Feature", "Enhancement"],
      default: "Feature",
    },
    attachment: {
      url: { type: String, default: null },
      name: { type: String, default: null },
      type: { type: String, default: null }, // mime type, used to decide if it's previewable as an image
    },
  },
  { timestamps: true }
);

// Reshape Mongo's _id into a plain "id" string so the frontend doesn't
// need to know anything about Mongo's document shape.
taskSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Task", taskSchema);