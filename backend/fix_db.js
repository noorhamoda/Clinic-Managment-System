const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'clinic.db');
const db = new sqlite3.Database(dbPath);

const runQuery = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(query, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const getQuery = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(query, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

async function fix() {
    try {
        console.log("Starting DB Fix...");
        
        // 1. Recreate table with correct constraints
        await runQuery(`PRAGMA foreign_keys=OFF`);
        await runQuery(`BEGIN TRANSACTION`);
        
        // Check if Doctor is already allowed by trying to rename
        await runQuery(`ALTER TABLE Users RENAME TO Users_old`);
        
        await runQuery(`
            CREATE TABLE Users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                phone TEXT,
                role TEXT NOT NULL CHECK(role IN ('Admin', 'Patient', 'Doctor')),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await runQuery(`INSERT INTO Users (id, name, email, password, phone, role, created_at) SELECT id, name, email, password, NULL, role, created_at FROM Users_old`);
        await runQuery(`DROP TABLE Users_old`);
        await runQuery(`COMMIT`);
        await runQuery(`PRAGMA foreign_keys=ON`);
        
        console.log("Users table updated successfully.");

        // 2. Add Doctor account
        const doctor = await getQuery(`SELECT * FROM Users WHERE email = 'doctor@clinic.com'`);
        if (!doctor) {
            const hashedPassword = await bcrypt.hash('doctor123', 10);
            await runQuery(
                `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                ['د. محمد النادي', 'doctor@clinic.com', hashedPassword, 'Doctor']
            );
            console.log("Doctor account created: doctor@clinic.com / doctor123");
        } else {
            console.log("Doctor account already exists.");
        }

    } catch (e) {
        console.error("Error during fix:", e.message);
        await runQuery(`ROLLBACK`).catch(() => {});
    } finally {
        db.close();
    }
}

fix();
