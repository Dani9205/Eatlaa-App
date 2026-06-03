const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const restaurantController = require('../controllers/restaurantController');

const router = express.Router();
const uploadDirectory = path.join(__dirname, '..', 'uploads', 'restaurants');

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

const uploadRestaurantImage = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return next();
  });
};

const uploadGalleryImages = (req, res, next) => {
  upload.array('images', 20)(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return next();
  });
};
 
router.get('/home', restaurantController.getHomeRestaurants);
router.get('/pick/result', restaurantController.getPickResult);
router.get('/suggestion/random', restaurantController.getRandomRestaurant);
router.post('/image', uploadRestaurantImage, restaurantController.uploadRestaurantImage);
router.post('/gallery', uploadGalleryImages, restaurantController.uploadGalleryImages);
router.post('/assist/message', restaurantController.sendAssistMessage);
router.get('/assist/:userId/messages', restaurantController.getAssistMessages);
router.delete('/assist/:userId/messages', restaurantController.clearAssistMessages);
router.get('/', restaurantController.getRestaurants);
router.post('/', restaurantController.createRestaurant);
router.get('/:restaurantId', restaurantController.getRestaurantById);
router.post('/:restaurantId/claim', restaurantController.claimRestaurant);
router.post('/:restaurantId/action', restaurantController.restaurantAction);
router.get('/:restaurantId/gallery', restaurantController.getGalleryImages);
router.post('/:restaurantId/menu-items', restaurantController.addMenuItem);
router.get('/:restaurantId/menu-items', restaurantController.getMenuItems);
router.post('/:restaurantId/reviews', restaurantController.addReview);
router.get('/:restaurantId/reviews', restaurantController.getReviews);
router.put('/:restaurantId', restaurantController.updateRestaurant);
router.delete('/:restaurantId', restaurantController.deleteRestaurant);

module.exports = router;
