
const express = require("express");
const mongoose = require("mongoose");
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE LOST OR FOUND ITEM
router.post("/", protect, async (req, res) => {
    try {
        const {
            title, description, category,
            type, location, date, image
        } = req.body;

        if (!title || !description || !category ||
            !type || !location || !date) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        if (!["lost", "found"].includes(type)) {
            return res.status(400).json({
                message: "Type must be lost or found"
            });
        }

        const newItem = new Item({
            title, description, category, type,
            location, date,
            image: image || "",
            reportedBy: req.user.id
        });

        await newItem.save();

        res.status(201).json({
            message: "Item reported successfully",
            item: newItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to report item",
            error: error.message
        });
    }
});

// GET ALL ITEMS + SEARCH + FILTER
router.get("/", async (req, res) => {
    try {
        const { search, type, category, status } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ];
        }

        if (type) {
            if (!["lost", "found"].includes(type)) {
                return res.status(400).json({
                    message: "Invalid item type"
                });
            }
            filter.type = type;
        }

        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }

        if (status) {
            filter.status = status;
        }

        const items = await Item.find(filter)
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });
    }
});

// GET MY REPORTED ITEMS
router.get("/my/reported", protect, async (req, res) => {
    try {
        const items = await Item.find({
            reportedBy: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch your reported items",
            error: error.message
        });
    }
});

// GET SINGLE ITEM
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name email");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch item",
            error: error.message
        });
    }
});

// UPDATE ITEM
router.put("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.reportedBy.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this item"
            });
        }

        const allowedFields = [
            "title", "description", "category",
            "type", "location", "date", "image", "status"
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        }

        await item.save();

        res.status(200).json({
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update item",
            error: error.message
        });
    }
});

// DELETE ITEM
router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.reportedBy.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this item"
            });
        }

        const relatedClaims = await Claim.find({
            item: item._id
        });

        if (relatedClaims.some(claim => claim.status === "approved")) {
            return res.status(400).json({
                message: "Items with approved claims cannot be deleted"
            });
        }

        await Claim.deleteMany({ item: item._id });
        await item.deleteOne();

        res.status(200).json({
            message: "Item and related pending claims deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete item",
            error: error.message
        });
    }
});

module.exports = router;
