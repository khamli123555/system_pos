const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
require('dotenv').config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// multer-storage-cloudinary v4+ may export differently — handle both
let StorageClass = CloudinaryStorage;
if (!StorageClass) {
    StorageClass = require('multer-storage-cloudinary');
}

const storage = new StorageClass({
    cloudinary: cloudinary,
    params: {
        folder: 'systme_pos',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    },
});

const upload = multer({ storage });

module.exports = upload;
