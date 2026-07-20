const bcrypt = require('bcryptjs');
const User = require('./models/User');
const { connectDB, sequelize } = require('./config/db');

async function seedData() {
    try {
        await connectDB();
        await sequelize.sync();

        // Seed Admin (Receptionist)
        const admin = await User.findOne({ where: { email: 'admin@clinic.com' } });
        if (!admin) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                name: 'مسؤول الاستقبال',
                email: 'admin@clinic.com',
                password: hashedPassword,
                role: 'Admin'
            });
            console.log("Admin seeded.");
        }

        // Seed Doctor (Dr. Mohamed Elnady)
        const doctor = await User.findOne({ where: { email: 'doctor@clinic.com' } });
        if (!doctor) {
            const hashedPassword = await bcrypt.hash('doctor123', 10);
            await User.create({
                name: 'د. محمد النادي',
                email: 'doctor@clinic.com',
                password: hashedPassword,
                role: 'Doctor'
            });
            console.log("Doctor seeded.");
        }

        console.log("Seeding complete.");
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}

seedData();
