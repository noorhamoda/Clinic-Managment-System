const AuthService = require('../services/authService');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const user = await AuthService.registerUser(name, email, password, role || 'Patient');
        res.status(201).json({ success: true, data: user });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await AuthService.loginUser(email, password);
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
};
