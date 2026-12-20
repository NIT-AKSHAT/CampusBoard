import mongoose from "mongoose";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Connects to MongoDB Atlas using the connection string in .env.
// Retries a few times because the first attempt can occasionally time out.
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env and fill it in.",
    );
  }

  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        family: 4, // use IPv4
        serverSelectionTimeoutMS: 10000, // give up on one attempt after 10s
        connectTimeoutMS: 10000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (err) {
      console.warn(
        `MongoDB connection attempt ${attempt}/${maxAttempts} failed: ${err.message}`,
      );
      if (attempt === maxAttempts) throw err;
      await sleep(3000);
    }
  }
};

export default connectDB;
