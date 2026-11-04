const {
  completeAuthorization,
  createAuthorizationUrl,
  disconnectGmail,
  getGmailConnectionStatus,
  syncGmailForUser,
} = require("../services/gmailService");

const startGmailConnection = async (req, res) => {
  try {
    const authorizationUrl = await createAuthorizationUrl(req.userId);
    return res.json({ authorizationUrl });
  } catch (error) {
    console.error("Start Gmail connection error:", error.message);
    return res.status(503).json({ message: error.message || "Gmail connection is unavailable" });
  }
};

const gmailCallback = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  if (req.query.error) {
    return res.redirect(`${clientUrl}/home?gmail=denied`);
  }

  try {
    await completeAuthorization(req.query.code, req.query.state);
    return res.redirect(`${clientUrl}/home?gmail=connected`);
  } catch (error) {
    console.error("Gmail authorization callback error:", error.message);
    return res.redirect(`${clientUrl}/home?gmail=error`);
  }
};

const gmailStatus = async (req, res) => {
  try {
    const connection = await getGmailConnectionStatus(req.userId);
    return res.json({ connection });
  } catch (error) {
    console.error("Read Gmail connection status error:", error.message);
    return res.status(500).json({ message: "Unable to load Gmail connection status" });
  }
};

const syncGmail = async (req, res) => {
  try {
    const result = await syncGmailForUser(req.userId);
    return res.json(result);
  } catch (error) {
    console.error("Gmail sync error:", error.message);
    return res.status(502).json({ message: error.message || "Unable to sync Gmail" });
  }
};

const removeGmailConnection = async (req, res) => {
  try {
    const result = await disconnectGmail(req.userId);
    return res.json({
      message: "Gmail disconnected. Imported applications were kept.",
      ...result,
    });
  } catch (error) {
    console.error("Disconnect Gmail error:", error.message);
    return res.status(500).json({ message: "Unable to disconnect Gmail" });
  }
};

module.exports = {
  gmailCallback,
  gmailStatus,
  removeGmailConnection,
  startGmailConnection,
  syncGmail,
};
