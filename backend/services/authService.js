const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditService = require('./auditService');

class AuthService {
    static async registerUser(name, email, password, role) {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'Patient'
        });

        await AuditService.logAction(user.id, 'CREATE', 'Users', user.id, { name, email, role });
        return { id: user.id, name, email, role };
    }

    static async loginUser(email, password) {
        const user = await User.findOne({ where: { email } });
        if (!user) throw new Error('User not found');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new Error('Invalid credentials');

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
    }
}

module.exports = AuthService;
