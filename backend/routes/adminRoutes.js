const express = require("express");
const User = require("../models/User");
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
    }
    next();
};

// Admin dashboard statistics and recent activity
router.get("/dashboard", protect, adminOnly, async (req, res) => {
    try {
        const [
            totalUsers, totalItems, lostItems, foundItems,
            availableItems, claimedItems, returnedItems,
            totalClaims, pendingClaims, approvedClaims, rejectedClaims,
            recentItems, recentClaims
        ] = await Promise.all([
            User.countDocuments(),
            Item.countDocuments(),
            Item.countDocuments({ type: "lost" }),
            Item.countDocuments({ type: "found" }),
            Item.countDocuments({ status: "available" }),
            Item.countDocuments({ status: "claimed" }),
            Item.countDocuments({ status: "returned" }),
            Claim.countDocuments(),
            Claim.countDocuments({ status: "pending" }),
            Claim.countDocuments({ status: "approved" }),
            Claim.countDocuments({ status: "rejected" }),
            Item.find().populate("reportedBy", "name email").sort({ createdAt: -1 }).limit(5),
            Claim.find().populate("item", "title").populate("claimedBy", "name email")
                .sort({ createdAt: -1 }).limit(5)
        ]);

        res.status(200).json({
            statistics: {
                totalUsers, totalItems, lostItems, foundItems,
                availableItems, claimedItems, returnedItems,
                totalClaims, pendingClaims, approvedClaims, rejectedClaims
            },
            recentItems,
            recentClaims
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to load admin dashboard",
            error: error.message
        });
    }
});

// Admin can view all users (never returns password hashes)
router.get("/users", protect, adminOnly, async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.status(200).json({ count: users.length, users });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users", error: error.message });
    }
});

// Admin can update an item's status
router.patch("/items/:id/status", protect, adminOnly, async (req, res) => {
    try {
        const { status } = req.body;
        if (!["available", "claimed", "returned"].includes(status)) {
            return res.status(400).json({
                message: "Status must be available, claimed, or returned"
            });
        }

        const item = await Item.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.status(200).json({ message: "Item status updated", item });
    } catch (error) {
        res.status(500).json({ message: "Failed to update item status", error: error.message });
    }
});

module.exports = router;
