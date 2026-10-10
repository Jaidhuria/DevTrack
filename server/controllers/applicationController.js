const mongoose = require("mongoose");
const User = require("../models/User");

const APPLICATION_STATUSES = ["applied", "screening", "interview", "offer", "rejected", "withdrawn"];

const normalizeApplication = (body = {}) => ({
  company: String(body.company || "").trim(),
  role: String(body.role || "").trim(),
  status: String(body.status || "applied").toLowerCase().trim(),
  appliedAt: body.appliedAt || undefined,
  jobUrl: String(body.jobUrl || "").trim(),
  location: String(body.location || "").trim(),
  resumeName: String(body.resumeName || "").trim(),
  resumeUrl: String(body.resumeUrl || "").trim(),
  notes: String(body.notes || "").trim(),
});

const validateApplication = (application) => {
  if (!application.company || !application.role || !application.resumeName) {
    return "Company, role, and resume name are required";
  }

  if (!APPLICATION_STATUSES.includes(application.status)) {
    return "Invalid application status";
  }

  if (application.appliedAt && Number.isNaN(new Date(application.appliedAt).getTime())) {
    return "Applied date is invalid";
  }

  return null;
};

const getApplications = async (req, res) => {
  const user = await User.findById(req.userId).select("applications").lean();

  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }

  const applications = [...(user.applications || [])].sort(
    (left, right) => new Date(right.appliedAt).getTime() - new Date(left.appliedAt).getTime(),
  );

  return res.json({ applications });
};

const createApplication = async (req, res) => {
  const application = normalizeApplication(req.body);
  const validationError = validateApplication(application);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const user = await User.findById(req.userId);
  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }

  user.applications.push(application);
  await user.save();

  return res.status(201).json({
    message: "Application added successfully",
    application: user.applications[user.applications.length - 1],
  });
};

const updateApplication = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.applicationId)) {
    return res.status(404).json({ message: "Application not found" });
  }

  const application = normalizeApplication(req.body);
  const validationError = validateApplication(application);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const user = await User.findOne({
    _id: req.userId,
    "applications._id": req.params.applicationId,
  });

  if (!user) {
    return res.status(404).json({ message: "Application not found" });
  }

  const currentApplication = user.applications.id(req.params.applicationId);
  Object.assign(currentApplication, application);
  await user.save();

  return res.json({
    message: "Application updated successfully",
    application: currentApplication,
  });
};

const deleteApplication = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.applicationId)) {
    return res.status(404).json({ message: "Application not found" });
  }

  const user = await User.findOne({
    _id: req.userId,
    "applications._id": req.params.applicationId,
  });

  if (!user) {
    return res.status(404).json({ message: "Application not found" });
  }

  user.applications.pull(req.params.applicationId);
  await user.save();

  return res.json({ message: "Application deleted successfully" });
};

module.exports = {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
};

module.exports = {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
};
