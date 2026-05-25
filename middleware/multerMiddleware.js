const multer = require('multer');
const path = require('path');

// Storage strategy
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads'); // File destination
    },
    filename: (req, file, cb) => {
        let prefix = '';
        // Differentiate cover vs book file
        if (file.fieldname === 'coverImg') {
            prefix = 'cover-';
        } else if (file.fieldname === 'bookFile') {
            prefix = 'book-';
        }
        // Use timestamp for uniqueness
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${prefix}${Date.now()}${ext}`);
    }
});

// File type filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/png',
        'image/jpg',
        'image/jpeg',
        'image/svg+xml',
        'application/pdf',
        'application/epub+zip'
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only images (png, jpg, jpeg, svg), PDF, or EPUB files are allowed!'), false);
    }
};

// Config including limits
const multerConfig = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 15 * 1024 * 1024 // 15 MB limit
    }
});

module.exports = multerConfig;
