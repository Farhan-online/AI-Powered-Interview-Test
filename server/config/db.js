import mongoose from 'mongoose';
import dns from 'dns';

// Force Node.js to use Google DNS for SRV record resolution
// (ISP/system DNS may block SRV queries needed by mongodb+srv://)
dns.setServers(['8.8.8.8', '8.8.4.4']);


/**
 * Connect to MongoDB.
 * Exits the process if the initial connection fails.
 * Mongoose handles auto-reconnect internally after initial connection.
 */
const connectDB = async () => {
    try {
        mongoose.set('strictQuery', true);

        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 30000, // allow time for replica set primary discovery
            connectTimeoutMS: 30000,
        });

        console.log(`✅ MongoDB connected: ${conn.connection.host}`);

        // Log disconnects in development
        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB disconnected – attempting reconnect…');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected');
        });

    } catch (err) {
        console.error(`❌ MongoDB connection error: ${err.message}`);
        process.exit(1);
    }
};

export default connectDB;
