const { Op } = require('sequelize');
const Restaurant = require('../models/Restaurant');
const RestaurantGallery = require('../models/RestaurantGallery');
const RestaurantReview = require('../models/RestaurantReview');
const RestaurantMenuItem = require('../models/RestaurantMenuItem');
const EatlaaAssistMessage = require('../models/EatlaaAssistMessage');

const restaurantResponse = (restaurant) => ({
  id: restaurant.id,
  name: restaurant.name,
  image: restaurant.image,
  description: restaurant.description,
  category: restaurant.category,
  cuisine: restaurant.cuisine,
  foodName: restaurant.foodName,
  address: restaurant.address,
  latitude: restaurant.latitude,
  longitude: restaurant.longitude,
  distanceKm: restaurant.distanceKm,
  rating: restaurant.rating,
  reviewCount: restaurant.reviewCount,
  isOpen: restaurant.isOpen,
  isHalal: restaurant.isHalal,
  isFeatured: restaurant.isFeatured,
  isFavorite: restaurant.isFavorite,
  openingHours: restaurant.openingHours,
  googleMapsUrl: restaurant.googleMapsUrl,
  ownerName: restaurant.ownerName,
  ownerPhone: restaurant.ownerPhone,
  ownerEmail: restaurant.ownerEmail,
  isClaimed: restaurant.isClaimed,
  likesCount: restaurant.likesCount,
  commentsCount: restaurant.commentsCount,
  bookmarksCount: restaurant.bookmarksCount,
  sharesCount: restaurant.sharesCount,
  tags: restaurant.tags,
  createdAt: restaurant.createdAt,
  updatedAt: restaurant.updatedAt,
});

const galleryResponse = (image) => ({
  id: image.id,
  restaurantId: image.restaurantId,
  image: image.image,
  caption: image.caption,
  createdAt: image.createdAt,
});

const reviewResponse = (review) => ({
  id: review.id,
  restaurantId: review.restaurantId,
  userId: review.userId,
  username: review.username,
  userImage: review.userImage,
  rating: review.rating,
  comment: review.comment,
  likesCount: review.likesCount,
  createdAt: review.createdAt,
});

const menuItemResponse = (item) => ({
  id: item.id,
  restaurantId: item.restaurantId,
  name: item.name,
  image: item.image,
  price: item.price,
  rating: item.rating,
  reviewCount: item.reviewCount,
  isTopPriority: item.isTopPriority,
  createdAt: item.createdAt,
});

const assistMessageResponse = (message) => ({
  id: message.id,
  userId: message.userId,
  sender: message.sender,
  message: message.message,
  quickActions: message.quickActions ? JSON.parse(message.quickActions) : null,
  createdAt: message.createdAt,
});

const booleanValue = (value) => {
  if (value === true || value === 'true' || value === '1' || value === 1) {
    return true;
  }

  if (value === false || value === 'false' || value === '0' || value === 0) {
    return false;
  }

  return value;
};

const restaurantPayload = (body) => ({
  name: body.name,
  image: body.image,
  description: body.description,
  category: body.category,
  cuisine: body.cuisine,
  foodName: body.foodName,
  address: body.address,
  latitude: body.latitude,
  longitude: body.longitude,
  distanceKm: body.distanceKm,
  rating: body.rating,
  reviewCount: body.reviewCount,
  isOpen: booleanValue(body.isOpen),
  isHalal: booleanValue(body.isHalal),
  isFeatured: booleanValue(body.isFeatured),
  isFavorite: booleanValue(body.isFavorite),
  openingHours: body.openingHours,
  googleMapsUrl: body.googleMapsUrl,
  ownerName: body.ownerName,
  ownerPhone: body.ownerPhone,
  ownerEmail: body.ownerEmail,
  isClaimed: booleanValue(body.isClaimed),
  likesCount: body.likesCount,
  commentsCount: body.commentsCount,
  bookmarksCount: body.bookmarksCount,
  sharesCount: body.sharesCount,
  tags: body.tags,
});

const removeUndefined = (data) => {
  Object.keys(data).forEach((key) => {
    if (data[key] === undefined) {
      delete data[key];
    }
  });

  return data;
};

const searchWhere = ({ search, tab, category, isHalal, isOpen }) => {
  const where = {};

  if (search) {
    const likeSearch = { [Op.like]: `%${search}%` };

    where[Op.or] = [
      { name: likeSearch },
      { foodName: likeSearch },
      { category: likeSearch },
      { cuisine: likeSearch },
      { tags: likeSearch },
    ];
  }

  if (tab === 'restaurants') {
    where.name = search ? { [Op.like]: `%${search}%` } : { [Op.ne]: null };
  }

  if (tab === 'foods') {
    where.foodName = search ? { [Op.like]: `%${search}%` } : { [Op.ne]: null };
  }

  if (category) {
    where.category = category;
  }

  if (isHalal !== undefined) {
    where.isHalal = booleanValue(isHalal);
  }

  if (isOpen !== undefined) {
    where.isOpen = booleanValue(isOpen);
  }

  return where;
};

const findRestaurant = async (restaurantId, res) => {
  const restaurant = await Restaurant.findByPk(restaurantId);

  if (!restaurant) {
    res.status(404).json({
      success: false,
      message: 'Restaurant not found.',
    });
    return null;
  }

  return restaurant;
};










exports.createRestaurant = async (req, res) => {
  try {
    const data = removeUndefined(restaurantPayload(req.body));

    if (!data.name) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant name is required.',
      });
    }

    const restaurant = await Restaurant.create(data);

    return res.status(201).json({
      success: true,
      message: 'Restaurant created successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to create restaurant.',
      error: error.message,
    });
  }
};









exports.uploadRestaurantImage = async (req, res) => {
  try {
    const { restaurantId } = req.body;

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant id is required.',
      });
    }

    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant image is required.',
      });
    }

    await restaurant.update({
      image: `/uploads/restaurants/${req.file.filename}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Restaurant image uploaded successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to upload restaurant image.',
      error: error.message,
    });
  }
};








exports.getHomeRestaurants = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const eatNow = await Restaurant.findAll({
      where: { isOpen: true },
      order: [
        ['isFeatured', 'DESC'],
        ['rating', 'DESC'],
      ],
      limit,
    });
    const halal = await Restaurant.findAll({
      where: { isHalal: true },
      order: [['rating', 'DESC']],
      limit,
    });
    const bestNearYou = await Restaurant.findAll({
      order: [
        ['distanceKm', 'ASC'],
        ['rating', 'DESC'],
      ],
      limit,
    });

    return res.status(200).json({
      success: true,
      message: 'Home restaurants fetched successfully.',
      data: {
        eatNow: eatNow.map(restaurantResponse),
        halal: halal.map(restaurantResponse),
        bestNearYou: bestNearYou.map(restaurantResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch home restaurants.',
      error: error.message,
    });
  }
};









exports.getRestaurants = async (req, res) => {
  try {
    const { search, tab = 'all', category, isHalal, isOpen } = req.query;
    const limit = Number(req.query.limit) || 20;
    const page = Number(req.query.page) || 1;
    const offset = (page - 1) * limit;

    const result = await Restaurant.findAndCountAll({
      where: searchWhere({ search, tab, category, isHalal, isOpen }),
      order: [
        ['isFeatured', 'DESC'],
        ['rating', 'DESC'],
      ],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      message: 'Restaurants fetched successfully.',
      data: {
        restaurants: result.rows.map(restaurantResponse),
        pagination: {
          total: result.count,
          page,
          limit,
          totalPages: Math.ceil(result.count / limit),
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch restaurants.',
      error: error.message,
    });
  }
};








exports.getRandomRestaurant = async (req, res) => {
  try {
    const count = await Restaurant.count({ where: { isOpen: true } });

    if (!count) {
      return res.status(404).json({
        success: false,
        message: 'No open restaurants found.',
      });
    }

    const offset = Math.floor(Math.random() * count);
    const restaurant = await Restaurant.findOne({
      where: { isOpen: true },
      offset,
    });

    return res.status(200).json({
      success: true,
      message: 'Restaurant suggestion fetched successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch restaurant suggestion.',
      error: error.message,
    });
  }
};








exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const [gallery, reviews, menuItems] = await Promise.all([
      RestaurantGallery.findAll({
        where: { restaurantId: restaurant.id },
        order: [['createdAt', 'DESC']],
      }),
      RestaurantReview.findAll({
        where: { restaurantId: restaurant.id },
        order: [['createdAt', 'DESC']],
        limit: 10,
      }),
      RestaurantMenuItem.findAll({
        where: { restaurantId: restaurant.id },
        order: [
          ['isTopPriority', 'DESC'],
          ['rating', 'DESC'],
        ],
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Restaurant fetched successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
        gallery: gallery.map(galleryResponse),
        reviews: reviews.map(reviewResponse),
        whatToOrder: menuItems.map(menuItemResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch restaurant.',
      error: error.message,
    });
  }
};








exports.getPickResult = async (req, res) => {
  try {
    const where = req.query.category ? { category: req.query.category } : {};
    const count = await Restaurant.count({ where });

    if (!count) {
      return res.status(404).json({
        success: false,
        message: 'No restaurant found.',
      });
    }

    const offset = Math.floor(Math.random() * count);
    const restaurant = await Restaurant.findOne({ where, offset });

    return res.status(200).json({
      success: true,
      message: "Here's your pick.",
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch pick result.',
      error: error.message,
    });
  }
};








exports.claimRestaurant = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const { ownerName, ownerPhone, ownerEmail } = req.body;

    if (!ownerName || !ownerPhone) {
      return res.status(400).json({
        success: false,
        message: 'Owner name and owner phone are required.',
      });
    }

    await restaurant.update({
      ownerName,
      ownerPhone,
      ownerEmail,
      isClaimed: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Restaurant claim request saved successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to claim restaurant.',
      error: error.message,
    });
  }
};










exports.restaurantAction = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const { action } = req.body;
    const actions = {
      like: 'likesCount',
      comment: 'commentsCount',
      bookmark: 'bookmarksCount',
      share: 'sharesCount',
      favorite: 'isFavorite',
    };
    const field = actions[action];

    if (!field) {
      return res.status(400).json({
        success: false,
        message: 'Action must be like, comment, bookmark, share, or favorite.',
      });
    }

    if (field === 'isFavorite') {
      await restaurant.update({ isFavorite: !restaurant.isFavorite });
    } else {
      await restaurant.increment(field, { by: 1 });
      await restaurant.reload();
    }

    return res.status(200).json({
      success: true,
      message: 'Restaurant action saved successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to save restaurant action.',
      error: error.message,
    });
  }
};









exports.addMenuItem = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    if (!req.body.name) {
      return res.status(400).json({
        success: false,
        message: 'Menu item name is required.',
      });
    }

    const item = await RestaurantMenuItem.create({
      restaurantId: restaurant.id,
      name: req.body.name,
      image: req.body.image,
      price: req.body.price,
      rating: req.body.rating,
      reviewCount: req.body.reviewCount,
      isTopPriority: booleanValue(req.body.isTopPriority) || false,
    });

    return res.status(201).json({
      success: true,
      message: 'Menu item added successfully.',
      data: {
        menuItem: menuItemResponse(item),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to add menu item.',
      error: error.message,
    });
  }
};









exports.getMenuItems = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const items = await RestaurantMenuItem.findAll({
      where: { restaurantId: restaurant.id },
      order: [
        ['isTopPriority', 'DESC'],
        ['rating', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Menu items fetched successfully.',
      data: {
        menuItems: items.map(menuItemResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch menu items.',
      error: error.message,
    });
  }
};









exports.uploadGalleryImages = async (req, res) => {
  try {
    const { restaurantId, caption } = req.body;
    const restaurant = await findRestaurant(restaurantId, res);

    if (!restaurant) {
      return;
    }

    if (!req.files || !req.files.length) {
      return res.status(400).json({
        success: false,
        message: 'At least one gallery image is required.',
      });
    }

    const images = await RestaurantGallery.bulkCreate(
      req.files.map((file) => ({
        restaurantId: restaurant.id,
        image: `/uploads/restaurants/${file.filename}`,
        caption,
      }))
    );

    return res.status(201).json({
      success: true,
      message: 'Gallery images uploaded successfully.',
      data: {
        gallery: images.map(galleryResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to upload gallery images.',
      error: error.message,
    });
  }
};









exports.getGalleryImages = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const gallery = await RestaurantGallery.findAll({
      where: { restaurantId: restaurant.id },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'Gallery fetched successfully.',
      data: {
        gallery: gallery.map(galleryResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch gallery.',
      error: error.message,
    });
  }
};








exports.addReview = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    if (!req.body.comment) {
      return res.status(400).json({
        success: false,
        message: 'Comment is required.',
      });
    }

    const review = await RestaurantReview.create({
      restaurantId: restaurant.id,
      userId: req.body.userId,
      username: req.body.username,
      userImage: req.body.userImage,
      rating: req.body.rating,
      comment: req.body.comment,
    });

    await restaurant.increment('commentsCount', { by: 1 });

    return res.status(201).json({
      success: true,
      message: 'Review added successfully.',
      data: {
        review: reviewResponse(review),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to add review.',
      error: error.message,
    });
  }
};








exports.getReviews = async (req, res) => {
  try {
    const restaurant = await findRestaurant(req.params.restaurantId, res);

    if (!restaurant) {
      return;
    }

    const reviews = await RestaurantReview.findAll({
      where: { restaurantId: restaurant.id },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'Reviews fetched successfully.',
      data: {
        reviews: reviews.map(reviewResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch reviews.',
      error: error.message,
    });
  }
};







exports.sendAssistMessage = async (req, res) => {
  try {
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        success: false,
        message: 'User id and message are required.',
      });
    }

    const userMessage = await EatlaaAssistMessage.create({
      userId,
      sender: 'user',
      message,
    });

    const restaurants = await Restaurant.findAll({
      where: searchWhere({ search: message, tab: 'all' }),
      order: [
        ['rating', 'DESC'],
        ['distanceKm', 'ASC'],
      ],
      limit: 3,
    });

    const assistantText = restaurants.length
      ? 'Here are some spots you may love.'
      : 'I could not find an exact match yet. Try ramen, halal, cafe, or nearby.';

    const assistantMessage = await EatlaaAssistMessage.create({
      userId,
      sender: 'assistant',
      message: assistantText,
      quickActions: JSON.stringify([
        'Find restaurants',
        'Get recommendations',
        'Explore nearby',
        'View popular spots',
      ]),
    });

    return res.status(201).json({
      success: true,
      message: 'Assist message sent successfully.',
      data: {
        messages: [
          assistMessageResponse(userMessage),
          assistMessageResponse(assistantMessage),
        ],
        recommendations: restaurants.map(restaurantResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to send assist message.',
      error: error.message,
    });
  }
};










exports.getAssistMessages = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await EatlaaAssistMessage.findAll({
      where: { userId },
      order: [['createdAt', 'ASC']],
    });

    return res.status(200).json({
      success: true,
      message: 'Assist messages fetched successfully.',
      data: {
        messages: messages.map(assistMessageResponse),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch assist messages.',
      error: error.message,
    });
  }
};









exports.clearAssistMessages = async (req, res) => {
  try {
    const { userId } = req.params;

    await EatlaaAssistMessage.destroy({ where: { userId } });

    return res.status(200).json({
      success: true,
      message: 'Assist chat cleared successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to clear assist chat.',
      error: error.message,
    });
  }
};









exports.updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found.',
      });
    }

    await restaurant.update(removeUndefined(restaurantPayload(req.body)));

    return res.status(200).json({
      success: true,
      message: 'Restaurant updated successfully.',
      data: {
        restaurant: restaurantResponse(restaurant),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to update restaurant.',
      error: error.message,
    });
  }
};









exports.deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found.',
      });
    }

    await restaurant.destroy();

    return res.status(200).json({
      success: true,
      message: 'Restaurant deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to delete restaurant.',
      error: error.message,
    });
  }
};
