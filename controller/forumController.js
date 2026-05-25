const Forum = require('../model/forumModel'); // Adjust path to your Forum model

//  CREATE POST
exports.addForum = async (req, res) => {
  try {
    const { name, title, content } = req.body;
    
    const newPost = new Forum({
      name,
      title,
      content,
      comments: []
    });
    
    const savedPost = await newPost.save();
    
    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: savedPost
    });
  } catch (error) {
    console.error('Add forum error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ GET ALL POSTS
exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Forum.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      message: 'Posts fetched successfully',
      data: posts
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

//  ADD COMMENT
exports.addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userName, text } = req.body;
    
    const post = await Forum.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    post.comments.push({ userName, text });
    await post.save();
    
    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: post
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

//  DELETE POST
exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.postId;
    
    const deletedPost = await Forum.findByIdAndDelete(postId);
    
    if (!deletedPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
      data: { deletedPostId: postId }
    });

  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting post',
      error: error.message
    });
  }
};

// // DELETE COMMENT
// exports.deleteComment = async (req, res) => {
//   try {
//     const { postId, commentId } = req.params;
    
//     const post = await Forum.findById(postId);
    
//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: 'Post not found'
//       });
//     }

//     const initialComments = post.comments.length;
//     post.comments = post.comments.filter(comment => comment._id.toString() !== commentId);
    
//     if (post.comments.length === initialComments) {
//       return res.status(404).json({
//         success: false,
//         message: 'Comment not found'
//       });
//     }
    
//     await post.save();

//     res.status(200).json({
//       success: true,
//       message: 'Comment deleted successfully',
//       data: { 
//         postId: postId,
//         deletedCommentId: commentId,
//         remainingComments: post.comments.length 
//       }
//     });

//   } catch (error) {
//     console.error('Delete comment error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error while deleting comment',
//       error: error.message
//     });
//   }
// };
