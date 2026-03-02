const express = require("express");
const {
  createLending,
  returnLending,
  getMyLendings,
  getAllLendings
} = require("../controllers/lendingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createLending);
router.patch("/:id/return", protect, returnLending);
router.get("/me", protect, getMyLendings);
router.get("/", protect, adminOnly, getAllLendings);

module.exports = router;
