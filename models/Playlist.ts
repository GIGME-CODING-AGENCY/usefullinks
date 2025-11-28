import { Schema, model, models, Document, Model } from 'mongoose'

export interface IPlaylist extends Document {
  title: string
  description?: string
  userId: string
  items: string[] // Array of UsefulItem IDs
  isPublic: boolean
  sharedWith?: string[] // Array of User IDs (friends)
  createdAt: Date
  updatedAt: Date
}

const PlaylistSchema = new Schema<IPlaylist>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    items: [{
      type: String,
      ref: 'UsefulItem',
    }],
    isPublic: {
      type: Boolean,
      default: false,
    },
    sharedWith: [{
      type: String,
      ref: 'User',
    }],
  },
  {
    timestamps: true,
  }
)

// Compound index for faster lookups by userId + visibility
PlaylistSchema.index({ userId: 1, isPublic: 1 })

// Export the model
const Playlist = models.Playlist || model<IPlaylist>('Playlist', PlaylistSchema)
export default Playlist
