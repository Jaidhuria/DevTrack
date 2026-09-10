const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const {
	currentUser,
	githubCallback,
	githubStart,
	login,
	logout,
	signup,
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/github", githubStart);
router.get("/github/callback", githubCallback);
router.get("/me", requireAuth, currentUser);
router.post("/logout", logout);

module.exports = router;