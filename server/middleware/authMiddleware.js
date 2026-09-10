const { getUserIdFromToken } = require("../services/authService");

const requireAuth = (req, res, next) => {
	const userId = getUserIdFromToken(req.cookies.devtrack_token);

	if (!userId) {
		return res.status(401).json({ message: "Authentication required" });
	}

	req.userId = userId;
	return next();
};

module.exports = requireAuth;
