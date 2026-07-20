const { Sequelize } = require("sequelize");
const path = require("path");

async function listUsers() {
  const oldSequelize = new Sequelize({
    dialect: "sqlite",
    storage: path.join(__dirname, "clinic.db"),
    logging: false,
  });

  try {
    const [users] = await oldSequelize.query("SELECT * FROM Users;");
    console.table(users);
  } catch (error) {
    console.error(error);
  } finally {
    await oldSequelize.close();
  }
}

listUsers();
