import cloudinary from "../lib/cloudinary.js";
import Post from "../models/post.model.js";
import Notification from "../models/notification.model.js";
import { sendCommentNotificationEmail } from "../emails/emailHandlers.js";

const getFeedPosts = async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate("author", "name username profilePicture headline")
      .populate("comments.user", "name profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, posts });
  } catch (error) {
    console.error("Get Feed Posts Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const createPost = async (req, res) => {
  try {
    const { image, content } = req.body;

    let newPost;

    if (image) {
      const result = await cloudinary.uploader.upload(image);
      newPost = await Post.create({
        image: result.secure_url,
        content,
        author: req.user._id,
      });
    } else {
      newPost = await Post.create({ content, author: req.user._id });
    }

    res.status(201).json({ success: true, post: newPost });
  } catch (error) {
    console.error("Create Post Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deletePost = async (req, res) => {
  try {
    const userId = req.user._id;
    const postId = req.params.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    if (post.author.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized action" });
    }

    if (post.image) {
      const imageId = post.image.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(imageId);
    }

    await Post.findByIdAndDelete(postId);

    res
      .status(200)
      .json({ success: true, message: "Post deleted successfully" });
  } catch (error) {}
};

const getPostById = async (req, res) => {
  try {
    const postId = req.params.id;
    const post = await Post.findById(postId)
      .populate("author", "name username profilePicture headline")
      .populate("comments.user", "name profilePicture username headline");

    if (!post) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error("Get Post by ID Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const createComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const { content } = req.body;

    const post = await Post.findByIdAndUpdate(
      postId,
      {
        $push: { comments: { user: req.user._id, content } },
      },
      { new: true }
    ).populate("author", "name email username headline profilePicture");

    // create a notification if the comment owner is not the post owner
    if (post.author._id.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        type: "comment",
        relatedUser: req.user._id,
        relatedPost: postId,
      });
    }

    try {
      const postUrl = `${process.env.CLIENT_URL}/post/${postId}`;
      await sendCommentNotificationEmail(
        post.author.email,
        post.author.name,
        req.user.name,
        postUrl,
        content
      );
    } catch (error) {
      console.log("Error in sending comment notification email:", error);
    }

    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error("Create Comment Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const post = await Post.findById(postId);
    const userId = req.user._id;

    if (post.likes.includes(userId)) {
      // unlike the post
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      // like the post
      post.likes.push(userId);
      // create a notification if the post owner is not the user who liked
      if (post.author.toString() !== userId.toString()) {
        await Notification.create({
          recipient: post.author,
          type: "like",
          relatedUser: userId,
          relatedPost: postId,
        });
      }
    }

    await post.save();
    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error("Like Post Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export {
  getFeedPosts,
  createPost,
  deletePost,
  getPostById,
  createComment,
  likePost,
};
