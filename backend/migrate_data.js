const { Sequelize } = require("sequelize");
const path = require("path");

// Import target models to ensure schema is synchronized
const User = require("./models/User");
const Appointment = require("./models/Appointment");
const MedicalRecord = require("./models/MedicalRecord");
const Prescription = require("./models/Prescription");
const Attachment = require("./models/Attachment");
const AuditLog = require("./models/AuditLog");
const { sequelize: targetSequelize } = require("./config/db");

// Source DB Connection (clinic.db)
const sourceSequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "clinic.db"),
  logging: false,
});

async function migrate() {
  try {
    console.log("-----------------------------------------");
    console.log("🔄 Starting Data Migration from clinic.db...");
    console.log("-----------------------------------------");

    await sourceSequelize.authenticate();
    await targetSequelize.authenticate();
    
    // 1. Sync target DB to ensure tables exist
    await targetSequelize.sync();
    console.log("✅ Target database schema synchronized.");

    // 2. Disable foreign keys in target to allow clean migration
    await targetSequelize.query("PRAGMA foreign_keys = OFF;");

    // 3. Define tables to migrate (in order of dependencies if possible, though FK is OFF)
    const tables = [
      { name: "Users", model: User },
      { name: "Appointments", model: Appointment },
      { name: "Medical_Records", model: MedicalRecord },
      { name: "Prescriptions", model: Prescription },
      { name: "Attachments", model: Attachment },
      { name: "Audit_Logs", model: AuditLog }
    ];

    for (const table of tables) {
      console.log(`📦 Migrating ${table.name}...`);
      
      // Get all rows from source
      const [rows] = await sourceSequelize.query(`SELECT * FROM ${table.name};`);
      
      if (rows.length === 0) {
        console.log(`ℹ️ No data found in source table ${table.name}.`);
        continue;
      }

      // Clear target table before migration
      await table.model.destroy({ where: {}, truncate: true });

      // Insert data into target
      // We use raw query for insertion to ensure we preserve IDs and exact values
      const columns = Object.keys(rows[0]);
      const columnNames = columns.join(", ");
      const placeholders = columns.map(() => "?").join(", ");

      for (const row of rows) {
        const values = columns.map(col => row[col]);
        await targetSequelize.query(
          `INSERT INTO ${table.name} (${columnNames}) VALUES (${placeholders})`,
          { replacements: values }
        );
      }
      
      console.log(`✅ Successfully migrated ${rows.length} rows to ${table.name}.`);
    }

    // 4. Re-enable foreign keys
    await targetSequelize.query("PRAGMA foreign_keys = ON;");
    console.log("-----------------------------------------");
    console.log("🎉 Data Migration Completed Successfully!");
    console.log("-----------------------------------------");

  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    await sourceSequelize.close();
    // targetSequelize is managed by the app, but we close it here for the script
    await targetSequelize.close();
    process.exit(0);
  }
}

migrate();
