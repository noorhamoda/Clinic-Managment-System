const AppointmentService = require('./services/appointmentService');
const { connectDB } = require('./config/db');

async function test() {
    await connectDB();
    const queue = await AppointmentService.getTodayQueue();
    console.log('Today Queue:', JSON.stringify(queue, null, 2));
    process.exit(0);
}

test();
