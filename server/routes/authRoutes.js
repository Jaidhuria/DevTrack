const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const {
	currentUser,
	updateUserProfile,
	githubCallback,
	githubStart,
	login,
	logout,
	requestPasswordReset,
	resetPassword,
	resendLoginOtp,
	signup,
	verifyLoginOtp,
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/login/verify", verifyLoginOtp);
router.post("/login/resend", resendLoginOtp);
router.post("/password/forgot", requestPasswordReset);
router.post("/password/reset", resetPassword);
router.get("/github", githubStart);
router.get("/github/callback", githubCallback);
router.get("/me", requireAuth, currentUser);
router.put("/profile", requireAuth, updateUserProfile);
router.post("/logout", logout);

module.exports = router;