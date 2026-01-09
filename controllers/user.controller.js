import cloudinary from "../lib/cloudinary.js";
import User from "../models/user.model.js";

const getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id).select("connections");

    if (!currentUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const suggestionsUsers = await User.find({
      _id: {
        $ne: req.user._id, // not current user
        $nin: currentUser.connections, // not already connected
      },
    })
      .select("name username profilePicture headline")
      .limit(5);

    res.status(200).json({ success: true, suggestions: suggestionsUsers });
  } catch (error) {
    console.error("Suggestions Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select(
      "-password"
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "username",
      "headline",
      "profilePicture",
      "coverPicture",
      "location",
      "about",
      "skills",
      "experience",
      "education",
    ];

    const updateData = {};

    // Copy only allowed + non-empty fields
    for (const field of allowedFields) {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updateData[field] = req.body[field];
      }
    }

    // update profilePicture and coverPicture
    if (req.body.profilePicture) {
      const result = await cloudinary.uploader.upload(req.body.profilePicture);
      updateData.profilePicture = result.secure_url;
    }
    if (req.body.coverPicture) {
      const result = await cloudinary.uploader.upload(req.body.coverPicture);
      updateData.coverPicture = result.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export { getSuggestions, getPublicProfile, updateProfile };
