const express = require("express");
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Student dashboard: the logged-in user's reported items and claims
router.get("/", protect, async (req, res) => {
    try {
        const [items, claims] = await Promise.all([
            Item.find({ reportedBy: req.user.id }).sort({ createdAt: -1 }),
            Claim.find({ claimedBy: req.user.id })
                .populate("item", "title category type location status date")
                .populate("reviewedBy", "name")
                .sort({ createdAt: -1 })
        ]);

        res.status(200).json({
            reportedItemsCount: items.length,
            claimsCount: claims.length,
            reportedItems: items,
            claims
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to load dashboard",
            error: error.message
        });
    }
});

module.exports = router;
