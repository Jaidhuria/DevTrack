require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const port = Number(process.env.PORT) || 5000;

if (require.main === module) {
  connectDB().catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`);
  });

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;