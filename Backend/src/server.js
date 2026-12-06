// src/server.js
const { env, connectDB } = require("./config");

connectDB()
  .then(() => {
    const app = require("./app");
    app.listen(env.PORT, () => {
      console.log(`🚀 Server running on port ${env.PORT}`);
    });
  })
  .catch((error) => {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  });