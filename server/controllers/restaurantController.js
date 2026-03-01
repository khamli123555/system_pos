const { Restaurant } = require('../models');

exports.getAllRestaurants = async (req, res) => {
    try {
        const restaurants = await Restaurant.findAll({
            where: { active: true },
            attributes: ['id', 'name']
        });
        res.json(restaurants);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
