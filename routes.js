
const dns = require('dns');

// Force Node.js to look up domains using Google's DNS instead of your local ISP
dns.setServers(['8.8.8.8', '8.8.4.4']);
const express = require("express");
const userController = require('./controller/userController');
const storyController = require('./controller/storyController');
const forumController = require("./controller/forumController");
const jwtMiddleWare = require("./middleware/jwtMiddleWare");
const multerConfig = require("./middleware/multerMiddleware");  // Your multer setup
const bookController = require('./controller/bookController');

const router = express.Router();  // Fixed: express.Router() not new

// Auth routes (no files)
router.post('/register', userController.registerController);
router.post('/login', userController.loginController);

// AI story generation (JSON only)
router.post('/generate-story', storyController.generateStory);


router.post('/add-story', 
   // Auth first
    multerConfig.fields([
       // Matches frontend FormData
    { name: 'bookFile', maxCount: 1 }    // Matches frontend FormData
  ]),
  bookController.addBookController
);

// view book
router.get('/viewBook',bookController.viewBookController)

// Forum post (no files)
router.post('/forum-post', forumController.addForum);
router.get('/forum-posts', forumController.getAllPosts);
router.post('/forum-comment/:id', forumController.addComment);
// router.post('/get-forum-comment', forumController.getcomment);

router.delete('/forum/post/:postId', forumController.deletePost);
// router.delete('/forum-comment/:postId/:commentId', forumController.deleteComment);

// Profile update (existing single file)
router.put('/user-profile-update',multerConfig.single("profile"),userController.editUserProfileController)
// router.post('/user-profile-update', upload.single('profile'), userController.editUserProfileController)

// Your complete admin routes:
router.get('/admin-books', bookController.getAllBookAdminController);
router.put('/admin-approve', bookController.approveBookAdminController);
router.put('/admin-reject', bookController.rejectBookAdminController); 
// path for payment
router.put('/make-payment',jwtMiddleWare,bookController.makePaymentController)
// routes/book.js


// get all uses
router.get('/users', userController.getAllUsersController);

// admin view
router.get('/admin-story/:id', bookController.getAllBookAdminController);
router.put('/admin-story-status/:id', bookController.updateBookStatusController);

module.exports = router;  // Fixed: consistent 'router' variable
