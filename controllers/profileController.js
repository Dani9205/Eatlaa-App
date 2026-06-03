const { Op } = require('sequelize');
const User = require('../models/User');

const profileResponse = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  profilePhoto: user.profilePhoto,
  displayName: user.displayName,
  username: user.username,
  bio: user.bio,
  location: user.location,
  latitude: user.latitude,
  longitude: user.longitude,
  isProfileSetupCompleted: user.isProfileSetupCompleted,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const normalizeUsername = (username) => {
  if (!username) {
    return username;
  }

  return username.trim().replace(/^@/, '').toLowerCase();
};

const findUser = async (userId, res) => {
  if (!userId) {
    res.status(400).json({
      success: false,
      message: 'User id is required.',
    });
    return null;
  }

  const user = await User.findByPk(userId);

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found.',
    });
    return null;
  }

  return user;
};







//upload profile pic
exports.uploadProfilePhoto = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await findUser(userId, res);

    if (!user) {
      return;
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Profile photo is required.',
      });
    }

    const profilePhoto = `/uploads/profiles/${req.file.filename}`;
    await user.update({ profilePhoto });

    return res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully.',
      data: {
        user: profileResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to upload profile photo.',
      error: error.message,
    });
  }
};









//update details
exports.updateProfileDetails = async (req, res) => {
  try {
    const { userId, displayName, username, bio, location } = req.body;
    const user = await findUser(userId, res);

    if (!user) {
      return;
    }

    if (!displayName || !username) {
      return res.status(400).json({
        success: false,
        message: 'Display name and username are required.',
      });
    }

    const cleanUsername = normalizeUsername(username);

    if (!/^[a-z0-9._]{3,30}$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message:
          'Username must be 3 to 30 characters and can only contain letters, numbers, dots, and underscores.',
      });
    }

    if (bio && bio.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Bio must be 50 characters or less.',
      });
    }

    const existingUsername = await User.findOne({
      where: {
        username: cleanUsername,
        id: { [Op.ne]: user.id },
      },
    });

    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'This username is already taken.',
      });
    }

    await user.update({
      displayName,
      username: cleanUsername,
      bio,
      location,
    });

    return res.status(200).json({
      success: true,
      message: 'Profile details saved successfully.',
      data: {
        user: profileResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to save profile details.',
      error: error.message,
    });
  }
};








//update location
exports.updateLocation = async (req, res) => {
  try {
    const { userId, location, latitude, longitude } = req.body;
    const user = await findUser(userId, res);

    if (!user) {
      return;
    }

    if (!location || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Location, latitude, and longitude are required.',
      });
    }

    await user.update({
      location,
      latitude,
      longitude,
      isProfileSetupCompleted: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Location saved successfully.',
      data: {
        user: profileResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to save location.',
      error: error.message,
    });
  }
};









//complete status update
exports.completeProfileSetup = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await findUser(userId, res);

    if (!user) {
      return;
    }

    await user.update({ isProfileSetupCompleted: true });

    return res.status(200).json({
      success: true,
      message: "You're all set.",
      data: {
        user: profileResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to complete profile setup.',
      error: error.message,
    });
  }
};










//get profile
exports.getProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await findUser(userId, res);

    if (!user) {
      return;
    }

    return res.status(200).json({
      success: true,
      message: 'Profile fetched successfully.',
      data: {
        user: profileResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch profile.',
      error: error.message,
    });
  }
};
