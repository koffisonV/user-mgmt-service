require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const initServer = require("./config/server");
const userRoutes = require("./routes/userRoutes");
const errorHandler = require("./utils/errorHandler");

const app = initServer();

app.use(express.json());
connectDB();
app.use("/api/users", userRoutes);

app.use(errorHandler);

// Start server only if this file is run directly (not imported for testing)
if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
