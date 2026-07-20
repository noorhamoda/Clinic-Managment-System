const AppointmentService = require("./services/appointmentService");
const { connectDB } = require("./config/db");

async function testQueue() {
  await connectDB();
  const queue = await AppointmentService.getTodayQueue();
  console.log("Today's Queue:");
  console.log(JSON.stringify(queue, null, 2));
  process.exit(0);
}

testQueue();
