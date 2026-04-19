const express = require("express");
const requireAuth = require("../middleware/auth");
const authorizeRoles = require("../middleware/authorizeRoles");
const validate = require("../middleware/validate");
const {
  updateProfileSchema,
  changePasswordSchema,
  getMe,
  updateProfile,
  changePassword,
  listSessions,
  revokeSession,
} = require("../controllers/userController");

const router = express.Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, validate(updateProfileSchema), updateProfile);
router.post(
  "/change-password",
  requireAuth,
  validate(changePasswordSchema),
  changePassword
);
router.get("/sessions", requireAuth, listSessions);
router.delete("/sessions/:id", requireAuth, revokeSession);

router.get("/admin/stats", requireAuth, authorizeRoles("admin"), async (req, res) => {
  res.json({
    stats: {
      message: "Admin-only analytics endpoint",
      generatedAt: new Date().toISOString(),
    },
  });
});

module.exports = router;
