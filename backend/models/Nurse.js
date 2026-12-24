import mongoose from 'mongoose'

// Public profile of a nurse. Login details live on the linked User.
const nurseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    credentials: { type: String, required: true },
    specialty: { type: String, required: true },
    experienceYears: { type: Number, required: true, min: 0 },
    bio: { type: String, default: '' },
    available: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('Nurse', nurseSchema)
