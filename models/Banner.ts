import mongoose, { Schema, Document, models, model } from 'mongoose'

export interface IBanner extends Document {
  title: string
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
  imageUrl?: string
  color?: 'indigo' | 'blue' | 'amber' | 'emerald' | 'neutral'
  userId: mongoose.Schema.Types.ObjectId
}

const BannerSchema = new Schema<IBanner>({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, trim: true },
  ctaLabel: { type: String, trim: true },
  ctaHref: { type: String, trim: true },
  imageUrl: { type: String, trim: true },
  color: { type: String, enum: ['indigo', 'blue', 'amber', 'emerald', 'neutral'], default: 'indigo' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export default models.Banner || model<IBanner>('Banner', BannerSchema)
