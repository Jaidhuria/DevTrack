
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const port = Number(process.env.PORT) || 5000;

if (require.main === module) {
  const startServer = async () => {
    try {
      await connectDB();

      app.listen(port, "0.0.0.0", () => {
        console.log(`Server running on port ${port}`);
      });
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      process.exit(1);
    }
  };

  startServer();
}

module.exports = app;
