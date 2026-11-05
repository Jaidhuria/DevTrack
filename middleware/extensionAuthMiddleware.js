const ExtensionDevice = require("../models/ExtensionDevice");
const { hashSecret } = require("../services/extensionService");

const requireExtensionAuth = async (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer ([A-Za-z0-9_-]{40,100})$/);
  if (!match) {
    return res.status(401).json({ message: "Pair the DevTrack extension before capturing applications" });
  }

  try {
    const device = await ExtensionDevice.findOneAndUpdate(
      {
        tokenHash: hashSecret(match[1]),
        expiresAt: { $gt: new Date() },
        revokedAt: null,
      },
      { $set: { lastUsedAt: new Date() } },
      { new: true },
    ).select("userId");

    if (!device) {
      return res.status(401).json({ message: "Extension session expired or revoked. Pair it again." });
    }

    req.userId = device.userId;
    req.extensionDeviceId = device._id;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = requireExtensionAuth;
