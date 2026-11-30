const { Sequelize, DataTypes } = require("sequelize");
require("dotenv").config();

// console.log("process.env.DB_HOST:", process.env.DB_HOST)
// console.log("process.env.DB_USER:", process.env.DB_USER)
// console.log("process.env.DB_PASSWORD:", process.env.DB_PASSWORD)
// console.log("process.env.DB_NAME:", process.env.DB_NAME)


const host = process.env.DB_HOST;
const user = process.env.DB_USER;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_NAME;

const sequelize = new Sequelize(database, user, password, {
  host: host,
  dialect: "mysql",
  logging: false,
  pool: {
    max: 100,
    min: 0,
    acquire: 60000,
    idle: 10000,
  },
});

// Database connection verify karna
async function dbConnection() {
  try {
    await sequelize.authenticate();
    console.log("Database connected!!");
    sequelize.sync()
      .then(() => {
        console.error("Synced");
      })
      .catch((error) => {
        console.error("Error during table creation or update:", error);
      });
  } catch (error) {
    console.error("Unable to connect to the database:", error.message);  // Detailed error message
  }
}
dbConnection();

// Graceful shutdown handling
process.on("SIGINT", async () => {
  try {
    await sequelize.close();
    console.log("Database connection closed.");
    process.exit(0);  // Gracefully shutdown
  } catch (err) {
    console.error("Error closing the connection:", err.message);  // Detailed error message
    process.exit(1);  // Exit with failure code
  }
});

// Export sequelize instance for use in other parts of the app
module.exports = sequelize;
