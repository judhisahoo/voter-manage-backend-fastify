import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || '';
    const conn = await mongoose.connect(uri as string, {
      // mongoose typings handle options; cast to any to avoid strict typing here
    } as any);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};
