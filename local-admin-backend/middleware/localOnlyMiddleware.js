
const localOnly = (req, res, next) => {
  // Check whether local Admin creation is enabled
  if (process.env.ADMIN_CREATION_ENABLED !== "true") {
    return res.status(403).json({
      success: false,
      message: "Admin account creation is disabled on this server",
    });
  }

  // Check whether request comes from localhost
  const clientIP = req.socket.remoteAddress;

  const isLocalRequest =
    clientIP === "127.0.0.1" ||
    clientIP === "::1" ||
    clientIP === "::ffff:127.0.0.1";

  if (!isLocalRequest) {
    return res.status(403).json({
      success: false,
      message: "This action is allowed only from the local computer",
    });
  }

  next();
};

module.exports = localOnly;
