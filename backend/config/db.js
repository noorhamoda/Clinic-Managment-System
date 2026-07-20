const { Sequelize } = require("sequelize");
const path = require("path");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../clinic_v2.db"),
  logging: false,
  pool: {
    max: 1,
    min: 0,
    idle: 10000,
  },
  dialectOptions: {
    timeout: 5000,
  },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.query("PRAGMA journal_mode=WAL;");
    console.log("Connected to the SQLite database with Sequelize.");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};

module.exports = { sequelize, connectDB };
