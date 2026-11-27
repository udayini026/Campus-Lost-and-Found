const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const promote = async () => {
    const email = process.argv[2];
    if (!email) {
        console.log('Usage: node scripts/makeAdmin.js "your-email@example.com"');
        process.exitCode = 1;
        return;
    }

    try {
        await connectDB();
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            console.log("User not found. Register this account first.");
            process.exitCode = 1;
            return;
        }

        user.role = "admin";
        await user.save();
        console.log(`Admin role assigned to ${user.email}. Log in again to receive an admin token.`);
    } catch (error) {
        console.error("Could not assign admin role:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

promote();
