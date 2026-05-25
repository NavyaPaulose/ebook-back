const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: true, timestamps: true }
);

const forumSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // post owner name
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    comments: [commentSchema], // array of structured comments
  },
  { timestamps: true } // gives createdAt, updatedAt
);

module.exports = mongoose.model("ForumPosts", forumSchema);
