const { Sequelize } = require("sequelize");
const path = require("path");

async function inspectOldDB() {
  const oldSequelize = new Sequelize({
    dialect: "sqlite",
    storage: path.join(__dirname, "clinic.db"),
    logging: false,
  });

  try {
    await oldSequelize.authenticate();
    console.log("Connected to old database.");

    const [tables] = await oldSequelize.query("SELECT name FROM sqlite_master WHERE type='table';");
    console.log("Tables in clinic.db:", tables.map(t => t.name).join(", "));

    for (const table of tables) {
      const [schema] = await oldSequelize.query(`PRAGMA table_info(${table.name});`);
      console.log(`\nSchema for ${table.name}:`);
      console.table(schema);
    }

  } catch (error) {
    console.error("Error inspecting old DB:", error);
  } finally {
    await oldSequelize.close();
  }
}

inspectOldDB();
