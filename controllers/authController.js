const crypto = require('crypto');
const { Op } = require('sequelize');
const User = require('../models/User');
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../utils/sendEmail');

const TOKEN_EXPIRY_SECONDS = 7 * 24 * 60 * 60;
const CODE_EXPIRY_MINUTES = 3;

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
    .toString('hex');

  return `${salt}:${hash}`;
};

const verifyPassword = (password, savedPassword) => {
  const [salt, originalHash] = savedPassword.split(':');

  if (!salt || !originalHash) {
    return false;
  }

  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
    .toString('hex');

  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(originalHash));
};

const base64Url = (input) =>
  Buffer.from(input).toString('base64url');

const signToken = (payload) => {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64Url(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRY_SECONDS,
    })
  );
  const signature = crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'eatlaa_secret')
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
};

const generateCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const codeExpiryDate = () =>
  new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000);

const userResponse = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
});








////signup
// exports.signup = async (req, res) => {
//   try {
//     const { firstName, lastName, email, phone, password, confirmPassword } = req.body;

//     if (!firstName || !email || !password || !confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         message: 'First name, email, password, and confirm password are required.',
//       });
//     }

//     if (password !== confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         message: 'Password and confirm password do not match.',
//       });
//     }

//     const existingUser = await User.findOne({
//       where: {
//         [Op.or]: [
//           { email },
//           ...(phone ? [{ phone }] : []),
//         ],
//       },
//     });

//     if (existingUser) {
//       return res.status(409).json({
//         success: false,
//         message: 'A user with this email or phone already exists.',
//       });
//     }

//     const verificationCode = generateCode();
//     const user = await User.create({
//       firstName,
//       lastName,
//       email,
//       phone,
//       password: hashPassword(password),
//       emailVerificationCode: verificationCode,
//       emailVerificationExpiresAt: codeExpiryDate(),
//     });

//     // OTP Email Send
//     await sendVerificationEmail(email, verificationCode);

//     return res.status(201).json({
//       success: true,
//       message: 'Account created successfully. Verify your email to continue.',
//       data: {
//         user: userResponse(user),
//         //verificationCode,
//       },
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: 'Unable to create account.',
//       error: error.message,
//     });
//   }
// };
exports.signup = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, confirmPassword } = req.body;

    if (!firstName || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'First name, email, password, and confirm password are required.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    const verificationCode = generateCode();

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email },
          ...(phone ? [{ phone }] : []),
        ],
      },
    });

    if (existingUser) {
      // Verified user => block signup
      if (existingUser.isEmailVerified) {
        return res.status(409).json({
          success: false,
          message: 'A user with this email or phone already exists.',
        });
      }

      // Unverified user => update existing record
      existingUser.firstName = firstName;
      existingUser.lastName = lastName;
      existingUser.phone = phone;
      existingUser.password = hashPassword(password);
      existingUser.emailVerificationCode = verificationCode;
      existingUser.emailVerificationExpiresAt = codeExpiryDate();

      await existingUser.save();

      await sendVerificationEmail(email, verificationCode);

      return res.status(200).json({
        success: true,
        message: 'Verification code resent successfully.',
        data: {
          user: userResponse(existingUser),
        },
      });
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password: hashPassword(password),
      emailVerificationCode: verificationCode,
      emailVerificationExpiresAt: codeExpiryDate(),
    });

    await sendVerificationEmail(email, verificationCode);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Verify your email to continue.',
      data: {
        user: userResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to create account.',
      error: error.message,
    });
  }
};









// //login
// exports.login = async (req, res) => {
//   try {
//     const { email, phone, password } = req.body;
//     const loginId = email || phone;

//     if (!loginId || !password) {
//       return res.status(400).json({
//         success: false,
//         message: 'Email or phone and password are required.',
//       });
//     }

//     const user = await User.findOne({
//       where: email ? { email } : { phone },
//     });

//     if (!user || !verifyPassword(password, user.password)) {
//       return res.status(401).json({
//         success: false,
//         message: 'Invalid login credentials.',
//       });
//     }

//     const token = signToken({
//       id: user.id,
//       email: user.email,
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Logged in successfully.',
//       data: {
//         token,
//         user: userResponse(user),
//       },
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: 'Unable to login.',
//       error: error.message,
//     });
//   }
// };
exports.login = async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const loginId = email || phone;

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email or phone and password are required.',
      });
    }

    const user = await User.findOne({
      where: email ? { email } : { phone },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials.',
      });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials.',
      });
    }

    // Email verification check
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
      });
    }

    const token = signToken({
      id: user.id,
      email: user.email,
    });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: userResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to login.',
      error: error.message,
    });
  }
};








//verify Email . OTP will send to given email 
exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required.',
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (
      user.emailVerificationCode !== code ||
      !user.emailVerificationExpiresAt ||
      user.emailVerificationExpiresAt < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code.',
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationCode = null;
    user.emailVerificationExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully.',
      data: {
        user: userResponse(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to verify email.',
      error: error.message,
    });
  }
};









//resend verification OTP
exports.resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.',
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified.',
      });
    }

    const verificationCode = generateCode();
    user.emailVerificationCode = verificationCode;
    user.emailVerificationExpiresAt = codeExpiryDate();
    await user.save();
    //send email
    await sendVerificationEmail(email, verificationCode);

    return res.status(200).json({
      success: true,
      message: 'Verification code generated successfully.',
      // data: {
      //   verificationCode,
      // },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to resend verification code.',
      error: error.message,
    });
  }
};








//forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.',
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const resetCode = generateCode();
    user.passwordResetCode = resetCode;
    user.passwordResetExpiresAt = codeExpiryDate();
    await user.save();

    //send email
    await sendPasswordResetEmail(email, resetCode);

    return res.status(200).json({
      success: true,
      message: 'Password reset code generated successfully.',
      // data: {
      //   resetCode,
      // },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to start password reset.',
      error: error.message,
    });
  }
};









//reset password
exports.resetPassword = async (req, res) => {
  try {
    const { email, code, password, confirmPassword } = req.body;

    if (!email || !code || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, code, password, and confirm password are required.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (
      user.passwordResetCode !== code ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code.',
      });
    }

    user.password = hashPassword(password);
    user.passwordResetCode = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to reset password.',
      error: error.message,
    });
  }
};
