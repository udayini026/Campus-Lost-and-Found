const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Item = require("../models/Item");

const samples = [
    ["Black Wallet", "A black leather wallet was found near the library entrance.", "Accessories", "found", "Library entrance", "2026-11-20"],
    ["Blue Water Bottle", "A blue reusable water bottle was left in the computer lab.", "Bottles", "found", "Computer Lab", "2026-11-21"],
    ["Student ID Card", "Student ID card reported missing after the morning lecture.", "ID Cards", "lost", "Main Academic Block", "2026-11-22"],
    ["Wireless Earbuds Case", "White earbuds charging case found beside the cafeteria.", "Electronics", "found", "Cafeteria", "2026-11-19"],
    ["Grey Backpack", "Grey backpack with notebooks reported missing.", "Bags", "lost", "Auditorium", "2026-11-18"],
    ["House Keys", "A set of keys with a small blue keychain was found.", "Keys", "found", "Sports Complex", "2026-11-23"],
    ["Scientific Calculator", "Black scientific calculator reported missing after class.", "Electronics", "lost", "Room 204", "2026-11-17"],
    ["Umbrella", "Foldable navy umbrella found near the hostel reception.", "Accessories", "found", "Hostel Reception", "2026-11-24"],
    ["Notebook", "A green notebook with handwritten lecture notes is missing.", "Books and Notes", "lost", "Seminar Hall", "2026-11-22"],
    ["Spectacle Case", "A brown spectacle case was found on a classroom desk.", "Accessories", "found", "Classroom Block", "2026-11-25"]
];

const seed = async () => {
    try {
        await connectDB();
        const user = await User.findOne().sort({ createdAt: 1 });
        if (!user) {
            console.log("Register a student account first, then run this script.");
            process.exitCode = 1;
            return;
        }

        let added = 0;
        for (const row of samples) {
            const [title, description, category, type, location, date] = row;
            const exists = await Item.findOne({ title, reportedBy: user._id });
            if (!exists) {
                await Item.create({
                    title, description, category, type, location,
                    date: new Date(date),
                    reportedBy: user._id
                });
                added++;
            }
        }
        console.log(`Sample data complete. Added ${added} new items; ${samples.length} sample titles checked.`);
    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seed();
