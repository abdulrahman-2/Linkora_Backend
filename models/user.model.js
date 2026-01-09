import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profilePicture: { type: String, default: "" },
    coverPicture: { type: String, default: "" },
    headline: { type: String, default: "Linkedin User" },
    location: { type: String, default: "" },
    about: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experience: [
      {
        title: String,
        company: String,
        start: Date,
        end: Date,
        description: String,
      },
    ],
    education: [
      {
        school: String,
        fieldOfStudy: String,
        start: Number,
        end: Number,
      },
    ],
    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);
export default User;
