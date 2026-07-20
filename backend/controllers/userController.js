const User = require('../models/User');
const { Op } = require('sequelize');

exports.searchPatients = async (req, res) => {
    try {
        const { q } = req.query;
        const users = await User.findAll({
            where: {
                role: 'Patient',
                name: { [Op.like]: `%${q}%` }
            },
            attributes: ['id', 'name', 'email'],
            limit: 10
        });
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
