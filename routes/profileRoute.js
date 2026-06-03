const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const profileController = require('../controllers/profileController');

const router = express.Router();
const uploadDirectory = path.join(__dirname, '..', 'uploads', 'profiles');

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed.'), false);
  }

  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const uploadProfilePhoto = (req, res, next) => {
  upload.single('profilePhoto')(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return next();
  });
};

router.post('/photo', uploadProfilePhoto, profileController.uploadProfilePhoto);
router.put('/details', profileController.updateProfileDetails);
router.put('/location', profileController.updateLocation);
router.put('/complete', profileController.completeProfileSetup);
router.get('/:userId', profileController.getProfile);

module.exports = router;
