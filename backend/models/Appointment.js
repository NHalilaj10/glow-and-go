import mongoose from 'mongoose'
import { hasStarted } from '../lib/slots.js'

const { ObjectId } = mongoose.Schema.Types

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: ObjectId, ref: 'User', required: true, index: true },
    nurse: { type: ObjectId, ref: 'Nurse', required: true },
    treatment: { type: ObjectId, ref: 'Treatment', required: true },
    // Copied at booking time so later price or name changes don't alter history.
    treatmentName: { type: String, required: true },
    price: { type: Number, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD, clinic time zone
    time: { type: String, required: true }, // HH:mm, clinic time zone
    address: { type: String, required: true },
    phone: { type: String, required: true },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['booked', 'completed', 'cancelled'], default: 'booked' },
    paid: { type: Boolean, default: false },
    refunded: { type: Boolean, default: false },
    stripeSessionId: { type: String, select: false },
  },
  { timestamps: true, toJSON: { virtuals: true } },
)

// Tells the website whether to offer Cancel or Complete.
appointmentSchema.virtual('started').get(function () {
  return hasStarted(this.date, this.time)
})

// The database itself refuses a second live appointment for the same nurse, or
// for the same patient, at the same time. Cancelled ones free the slot.
const live = { status: { $in: ['booked', 'completed'] } }
appointmentSchema.index({ nurse: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: live })
appointmentSchema.index({ patient: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: live })

export default mongoose.model('Appointment', appointmentSchema)
