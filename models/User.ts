import mongoose, { Schema, Document } from 'mongoose'


export interface IUser extends Document {
  email: string
  password?: string // hashed (optional for OAuth)
  freeDownloads: number
  referralCount: number
  provider?: 'google' | 'local'
  googleId?: string
  name?: string
  avatar?: string
  isAdmin?: boolean
  isSupport?: boolean
  firebaseUid?: string
  emailVerified?: boolean
  referralCode?: string
  referredBy?: mongoose.Types.ObjectId
  bookmarks?: mongoose.Types.ObjectId[]
  authMethod?: 'email' | 'email-password' | 'google' | 'passwordless'
  createdAt?: Date
  lastLoginAt?: Date
  playlists?: Array<{
    name: string;
    items: string[];  // Array of UsefulItem IDs
    createdAt: Date;
  }>;
  friends?: mongoose.Types.ObjectId[];
  friendRequestsSent?: mongoose.Types.ObjectId[];
  friendRequestsReceived?: mongoose.Types.ObjectId[];
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false },
  freeDownloads: { type: Number, default: 10 }, // Will be overridden by admin settings in signup
  referralCount: { type: Number, default: 0 },
  provider: { type: String, enum: ['google', 'local'], default: 'local' },
  googleId: { type: String },
  name: { type: String },
  avatar: { type: String },
  isAdmin: { type: Boolean, default: false }, // New: admin flag
  isSupport: { type: Boolean, default: false }, // Support role
  firebaseUid: { type: String }, // For Firebase users
  emailVerified: { type: Boolean, default: false }, // For Firebase email verification
  referralCode: { type: String }, // For referral system
  referredBy: { type: Schema.Types.ObjectId, ref: 'User' }, // Who referred this user
  bookmarks: [{ type: Schema.Types.ObjectId, ref: 'UsefulItem' }],
  authMethod: { type: String, enum: ['email', 'email-password', 'google', 'passwordless'], default: 'email' },
  createdAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date, default: Date.now }
  ,playlists: [{
    name: { type: String, required: true },
    items: [{ type: Schema.Types.ObjectId, ref: 'UsefulItem' }],
    createdAt: { type: Date, default: Date.now }
  }],
  friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  friendRequestsSent: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  friendRequestsReceived: [{ type: Schema.Types.ObjectId, ref: 'User' }]
})

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
