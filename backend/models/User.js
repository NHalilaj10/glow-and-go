import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['patient', 'nurse', 'admin'], default: 'patient' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  { timestamps: true },
)

userSchema.statics.hashPassword = (password) => bcrypt.hash(password, 10)

userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash)
}

userSchema.methods.toPublic = function () {
  const { id, name, email, role, phone, address } = this
  return { id, name, email, role, phone, address }
}

export default mongoose.model('User', userSchema)
