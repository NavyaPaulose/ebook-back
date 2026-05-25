const bookDetails = require('../model/storyModel'); 
const stripe= require("stripe")(process.env.stripeKey)
//  Correct import

//  Fixed: Proper async function syntax (no 'export' in CommonJS)
exports.addBookController = async (req, res) => {
  try {
    console.log('req.body:', req.body);
    console.log('req.files:', req.files);
    
    const { title, author, bookType, price, bookText, coverImg,status } = req.body;

    //  Validation
    if (!title?.trim() || !author?.trim() || !bookType) {
      return res.status(400).json({ 
        error: "Title, author and bookType are required." 
      });
    }

    //  Clean HTML content from ReactQuill
    const cleanBookText = bookText?.replace(/<p><br><\/p>/g, '').trim() || '';

    const bookData = {
      title: title.trim(),
      author: author.trim(),
      bookType,
      price: bookType === 'paid' ? parseFloat(price || 0) : 0,
      bookText: cleanBookText,
      status: 'pending'
     
    };

    // Prefer URL from body if provided
    if (coverImg && typeof coverImg === 'string') {
      // When you send a direct image URL from frontend
      bookData.coverImg = coverImg;             
    }

    // Handle uploaded files
    if (req.files) {
      if (req.files.coverImg?.[0]) {
        bookData.coverImg = req.files.coverImg[0].path.replace(/\\/g, '/');  // "uploads/..."
      }
      if (req.files.bookFile?.[0]) {
        bookData.bookFile = req.files.bookFile[0].path.replace(/\\/g, '/');
      }
    }

    // Save to MongoDB
    const newBook = new bookDetails(bookData);
    const savedBook = await newBook.save();

    console.log('Book saved:', savedBook._id);
    
    res.status(201).json({
      status: 201,
      message: 'Book created successfully',
      data: savedBook
    });
  } catch (error) {
    console.error('Add book error:', error);
    res.status(500).json({ 
      error: 'Failed to create book', 
      details: error.message 
    });
  }
};


// view book on dashboard

exports.viewBookController = async (req, res) => {
  console.log('inside viewBook controller');
  
  try {
    // ONLY SHOW APPROVED BOOKS ON DASHBOARD
    const approvedBooks = await bookDetails
      .find({ status: 'approved' })  // Filter approved only
      .sort({ createdAt: -1 })       // Newest first
      .select('title author price coverImg bookType'); // Only needed fields
    
    console.log(`Found ${approvedBooks.length} approved books`);
    res.status(200).json(approvedBooks);
    
  } catch (err) {
    console.error('View books error:', err);
    res.status(500).json({ error: err.message });
  }
}


// admin

// to get all books-pending status
exports.getAllBookAdminController = async (req, res) => {
  console.log('inside getAllbook controller');


  // logic

  try {

      const allBooks = await bookDetails.find()
      res.status(200).json(allBooks)

  } catch (err) {
      res.status(500).json(err)
  }

}

// to approve books-status approved

exports.approveBookAdminController = async (req, res) => {
  console.log('inside approvebook controller');
  
  const { _id, title, author, noofpages, imgurl, price, dprice, abstract, publisher, language, isbn, category, uploadedImg, status, userMail, brought } = req.body;
  
  console.log(_id, title, author, noofpages, imgurl, price, dprice, abstract, publisher, language, isbn, category, uploadedImg, status, userMail, brought);
  
  try {
    const updatedBooks = await bookDetails.findByIdAndUpdate(
      _id,  //  Use the ID directly
      { 
        status: "approved"  
      },
      { new: true }
    );
    
    if (!updatedBooks) {
      return res.status(404).json({ error: 'Book not found' });
    }
    
    console.log('Book approved:', updatedBooks.title);
    res.status(200).json({
      success: true,
      message: 'Book approved successfully!',
      data: updatedBooks
    });
    
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

exports.rejectBookAdminController = async (req, res) => {
  console.log('inside rejectbook controller');
  
  const { _id, title, author, noofpages, imgurl, price, dprice, abstract, publisher, language, isbn, category, uploadedImg, status, userMail, brought } = req.body;
  
  console.log(_id, title, author, noofpages, imgurl, price, dprice, abstract, publisher, language, isbn, category, uploadedImg, status, userMail, brought);
  
  try {
    const updatedBooks = await bookDetails.findByIdAndUpdate(
      _id,  //  ID directly
      { 
        status: "rejected"  // Only update status
      },
      { new: true }
    );
    
    if (!updatedBooks) {
      return res.status(404).json({ error: 'Book not found' });
    }
    
    console.log('Book rejected:', updatedBooks.title);
    res.status(200).json({
      success: true,
      message: 'Book rejected successfully!',
      data: updatedBooks
    });
    
  } catch (err) {
    console.error('Reject error:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// controllers/bookController.js - ADD THESE TWO FUNCTIONS

// 1. Get single story by ID (Admin View)
// controllers/bookController.js - ADD THESE TWO FUNCTIONS (COMPLETE)

exports.getStoryByIdController = async (req, res) => {
  try {
    const book = await bookDetails.findById(req.params.id).lean() // raw doc
    if (!book) {
      return res.status(404).json({ message: 'Book not found' })
    }
    return res.status(200).json(book) // send book directly
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

exports.updateBookStatusController = async (req, res) => {
  try {
    console.log('Updating book status:', req.params.id, req.body.status);
    
    const { status } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Use: pending, approved, rejected' 
      });
    }

    const updatedBook = await bookDetails.findByIdAndUpdate(
      req.params.id,
      { 
        status: status,
        updatedAt: new Date()
      },
      { 
        new: true,
        runValidators: true 
      }
    ).select('title status updatedAt');

    if (!updatedBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.status(200).json({
      status: 'success',
      message: `Book status updated to "${status}"!`,
      data: updatedBook
    });
    
  } catch (error) {
    console.error('Error updating book status:', error);
    res.status(500).json({ error: error.message });
  }
};

// payment




exports.makePaymentController = async (req, res) => {
  console.log( req.body);
  
  try {
    const { bookId } = req.body;  // ✅ You have this!
    
    if (!bookId) {
      return res.status(400).json({ msg: 'Missing bookId' });
    }

    // ✅ Fetch book from DB
    const book = await bookDetails.findById(bookId);
    if (!book) {
      return res.status(404).json({ msg: 'Book not found' });
    }

    console.log( book.title);

    //  Create Stripe session
    const line_item = [{
      price_data: {
        currency: "usd",
        product_data: {
          name: book.title,
          description: book.author,
          images: [book.coverImg],
        },
        unit_amount: Math.round(book.price * 100)  // Convert to cents
      },
      quantity: 1
    }];

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: line_item,
      mode: 'payment',
      success_url: 'http://localhost:5173/paymentSuccess',
      cancel_url: 'http://localhost:5173/paymentError',
      metadata: { bookId, userId: req.payload }  // Use your req.payload
    });
   

    console.log( session.url);
    res.json({ url: session.url });  
    
  } catch (err) {
    console.error( err);
    res.status(500).json({ msg: err.message });
  }
};







