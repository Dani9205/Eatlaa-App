const express = require('express');
const bodyParser = require('body-parser');
require('dotenv').config(); // Load environment variables
const sequelize = require('./config/db'); // Initialize DB connection
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoute');
const restaurantRoutes = require('./routes/restaurantRoute');
require('./models/User');
require('./models/Restaurant');
require('./models/RestaurantGallery');
require('./models/RestaurantReview');
require('./models/RestaurantMenuItem');
require('./models/EatlaaAssistMessage');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Eatlaa API is running.',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/restaurants', restaurantRoutes);

// Start server
sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to sync database:', err);
    process.exit(1);
  });
