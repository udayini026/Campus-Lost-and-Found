
const express = require("express");
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// ADMIN AUTHORIZATION
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }
    next();
};

// SUBMIT A CLAIM
router.post("/", protect, async (req, res) => {
    try {
        const { item, claimMessage, proofDescription } = req.body;

        if (!item || !claimMessage?.trim() || !proofDescription?.trim()) {
            return res.status(400).json({
                message: "All claim fields are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(item)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const foundItem = await Item.findById(item);

        if (!foundItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (foundItem.type !== "found" ||
            foundItem.status !== "available") {
            return res.status(400).json({
                message: "This item is not available for claiming"
            });
        }

        if (foundItem.reportedBy.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot claim your own item"
            });
        }

        const existingClaim = await Claim.findOne({
            item,
            claimedBy: req.user.id,
            status: "pending"
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "You already have a pending claim"
            });
        }

        const newClaim = new Claim({
            item,
            claimedBy: req.user.id,
            claimMessage,
            proofDescription
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully",
            claim: newClaim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit claim",
            error: error.message
        });
    }
});

// GET MY CLAIMS
router.get("/my", protect, async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user.id
        })
        .populate("item")
        .populate("reviewedBy", "name email");

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch claims",
            error: error.message
        });
    }
});

// ADMIN: GET ALL CLAIMS
router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
            .populate("reviewedBy", "name email");

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch all claims",
            error: error.message
        });
    }
});

// ADMIN: APPROVE CLAIM
router.put("/:id/approve", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid claim ID"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({
                message: "This claim has already been reviewed"
            });
        }

        const item = await Item.findById(claim.item);

        if (!item || item.status !== "available") {
            return res.status(400).json({
                message: "Item is no longer available"
            });
        }

        claim.status = "approved";
        claim.reviewedBy = req.user.id;
        claim.reviewedAt = new Date();

        item.status = "claimed";

        await claim.save();
        await item.save();

        res.status(200).json({
            message: "Claim approved successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to approve claim",
            error: error.message
        });
    }
});

// ADMIN: REJECT CLAIM
router.put("/:id/reject", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid claim ID"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({
                message: "This claim has already been reviewed"
            });
        }

        claim.status = "rejected";
        claim.reviewedBy = req.user.id;
        claim.reviewedAt = new Date();

        await claim.save();

        res.status(200).json({
            message: "Claim rejected successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to reject claim",
            error: error.message
        });
    }
});

module.exports = router;
