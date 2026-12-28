require("dotenv").config();

const mongoose = require("mongoose");

const isProduction = process.env.NODE_ENV === "production";

// Local: mongodb://127.0.0.1:27017/refind  |  Production: MongoDB Atlas URI in .env
const MONGODB_URI =
    process.env.MONGODB_URI ||
    (isProduction ? null : "mongodb://127.0.0.1:27017/refind");

let connectionPromise = null;

// Connect once; every caller gets the same promise.
function connectDB() {
    if (!MONGODB_URI) {
        return Promise.reject(
            new Error("MONGODB_URI is not set in the environment (.env)")
        );
    }
    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(MONGODB_URI)
            .then((m) => {
                console.log("MongoDB connection successful");
                console.log("MongoDB connected to:", m.connection.host);
                console.log("Database name:", m.connection.name);
                return m;
            })
            .catch((err) => {
                connectionPromise = null;
                throw err;
            });
    }
    return connectionPromise;
}

module.exports = { connectDB, MONGODB_URI };
