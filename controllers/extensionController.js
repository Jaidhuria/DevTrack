const mongoose = require("mongoose");
const ExtensionDevice = require("../models/ExtensionDevice");
const ExtensionPairing = require("../models/ExtensionPairing");
const User = require("../models/User");
const {
  createPairingCode,
  exchangePairingCode,
} = require("../services/extensionService");
const {
  createApplicationFromExtension,
  normalizeApplication,
  validateApplication,
} = require("./applicationController");

const createPairing = async (req, res) => {
  try {
    const pairing = await createPairingCode(req.userId);
    return res.json(pairing);
  } catch (error) {
    console.error("Create extension pairing code error:", error);
    return res.status(500).json({ message: "Unable to create an extension pairing code" });
  }
};

const pairExtension = async (req, res) => {
  try {
    const result = await exchangePairingCode(req.body?.code, req.body?.deviceName);
    return res.json(result);
  } catch (error) {
    if (error.message === "Pairing code is invalid or expired") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Pair extension error:", error);
    return res.status(500).json({ message: "Unable to pair the extension" });
  }
};

const getDevices = async (req, res) => {
  try {
    const devices = await ExtensionDevice.find({ userId: req.userId, revokedAt: null })
      .select("deviceName createdAt expiresAt lastUsedAt")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ devices });
  } catch (error) {
    console.error("List extension devices error:", error);
    return res.status(500).json({ message: "Unable to load paired devices" });
  }
};

const revokeDevice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.deviceId)) {
    return res.status(404).json({ message: "Extension device not found" });
  }
  try {
    const device = await ExtensionDevice.findOneAndUpdate(
      { _id: req.params.deviceId, userId: req.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
      { new: true },
    );
    if (!device) return res.status(404).json({ message: "Extension device not found" });
    return res.json({ message: "Extension device disconnected" });
  } catch (error) {
    console.error("Revoke extension device error:", error);
    return res.status(500).json({ message: "Unable to disconnect this extension device" });
  }
};

const disconnectCurrentExtension = async (req, res) => {
  try {
    await ExtensionDevice.findOneAndUpdate(
      { _id: req.extensionDeviceId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    return res.json({ message: "This extension has been disconnected" });
  } catch (error) {
    console.error("Self-revoke extension error:", error);
    return res.status(500).json({ message: "Unable to disconnect this extension" });
  }
};

const captureApplication = async (req, res) => {
  const application = normalizeApplication(req.body);
  const validationError = validateApplication(application);
  if (validationError) return res.status(400).json({ message: validationError });

  const captureId = String(req.body?.captureId || "").trim();
  if (!/^[\da-f-]{36}$/i.test(captureId)) {
    return res.status(400).json({ message: "Capture ID is invalid. Refresh the extension and try again." });
  }

  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: "User no longer exists" });

    const existing = user.applications.find((item) => item.sourceCaptureId === captureId);
    if (existing) return res.json({ message: "Application was already captured", application: existing });

    const result = await createApplicationFromExtension(user, application, captureId);
    return res.status(result.alreadyCaptured ? 200 : 201).json({
      message: result.alreadyCaptured ? "Application was already captured" : "Application captured successfully",
      application: result.application,
    });
  } catch (error) {
    console.error("Capture application from extension error:", error);
    return res.status(500).json({ message: "Unable to save this application" });
  }
};

const disconnectAllDevices = async (req, res) => {
  try {
    await Promise.all([
      ExtensionPairing.deleteMany({ userId: req.userId }),
      ExtensionDevice.updateMany(
        { userId: req.userId, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      ),
    ]);
    return res.json({ message: "All browser extensions disconnected" });
  } catch (error) {
    console.error("Disconnect all extensions error:", error);
    return res.status(500).json({ message: "Unable to disconnect browser extensions" });
  }
};

module.exports = {
  captureApplication,
  createPairing,
  disconnectCurrentExtension,
  disconnectAllDevices,
  getDevices,
  pairExtension,
  revokeDevice,
};
