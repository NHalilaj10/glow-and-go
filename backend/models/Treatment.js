import mongoose from 'mongoose'

const treatmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    summary: { type: String, required: true },
    ingredients: { type: [String], default: [] },
    durationMinutes: { type: Number, required: true, min: 15, max: 60 },
    price: { type: Number, required: true, min: 1 }, // whole US dollars
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('Treatment', treatmentSchema)
