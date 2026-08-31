import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

async function seedAdmin() {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in .env.local');
    process.exit(1);
  }

  const username = process.argv[2];
  const email = process.argv[3];
  const password = process.argv[4];
  const name = process.argv[5] || 'System Admin';

  if (!username || !email || !password) {
    console.error('❌ Usage: npm run db:seed <username> <email> <password> [name]');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const UserSchema = new mongoose.Schema({
      name: String,
      email: String,
      username: String,
      password: String,
      role: String,
      isActive: Boolean,
    }, { timestamps: true });

    const User = mongoose.models.User || mongoose.model('User', UserSchema);

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      console.error('❌ User already exists with this email or username');
      await mongoose.disconnect();
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const adminUser = await User.create({
      name,
      email,
      username,
      password: hashedPassword,
      role: 'system_admin',
      isActive: true,
    });

    console.log('✅ Admin user created successfully:');
    console.log(`   Name: ${adminUser.name}`);
    console.log(`   Username: ${adminUser.username}`);
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Role: ${adminUser.role}`);

    await mongoose.disconnect();
    console.log('✅ Done');
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    process.exit(1);
  }
}

seedAdmin();