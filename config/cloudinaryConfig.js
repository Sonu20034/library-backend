const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// ✅ Cloudinary ko apni credentials do
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ✅ Storage config — cloudinary pe save karo
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'library-app', // cloudinary me folder naam
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 500, height: 700, crop: 'limit' }],
    // Book image size limit
  },
});

// ✅ Profile image ke liye alag storage
const profileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'library-app/profiles', // alag folder profiles ke liye
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 300, height: 300, crop: 'fill' }],
    // Profile square crop
  },
});

// ✅ Upload middleware
const uploadBookImage = multer({ storage: storage });
const uploadProfileImage = multer({ storage: profileStorage });

module.exports = { uploadBookImage, uploadProfileImage };