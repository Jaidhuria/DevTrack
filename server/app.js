const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(
	cors({
		origin: process.env.CLIENT_URL || "http://localhost:5173",
		credentials: true,
	}),
);
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_request, response) => {
	response.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_request, response) => {
	response.status(404).json({ message: "Route not found" });
});

app.use((error, _request, response, _next) => {
	console.error(error);
	response.status(500).json({ message: "Internal server error" });
});

module.exports = app;