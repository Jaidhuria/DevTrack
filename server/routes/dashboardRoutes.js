const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const { getDashboard, updateProfiles, verifyHandle } = require("../controllers/dashboardController");
const {
	createApplication,
	deleteApplication,
	getApplications,
	updateApplication,
} = require("../controllers/applicationController");

const router = express.Router();

router.use(requireAuth);
router.get("/", getDashboard);
router.put("/profiles", updateProfiles);
router.post("/verify-handle", verifyHandle);
router.get("/applications", getApplications);
router.post("/applications", createApplication);
router.put("/applications/:applicationId", updateApplication);
router.delete("/applications/:applicationId", deleteApplication);

module.exports = router;