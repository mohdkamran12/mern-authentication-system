const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const hashToken = (rawToken) =>
  crypto.createHash("sha256").update(rawToken).digest("hex");

const signAccessToken = (userId, role, accessSecret, expiresIn) =>
  jwt.sign({ sub: userId, role, type: "access" }, accessSecret, { expiresIn });

const signRefreshToken = (userId, role, tokenVersion, refreshSecret, expiresIn) => {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    { sub: userId, role, type: "refresh", tokenVersion, jti },
    refreshSecret,
    { expiresIn }
  );
  return { token, jti };
};

const randomToken = () => crypto.randomBytes(32).toString("hex");

module.exports = {
  hashToken,
  signAccessToken,
  signRefreshToken,
  randomToken,
};
