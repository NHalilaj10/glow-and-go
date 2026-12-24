import mongoose from 'mongoose'
import User from '../models/User.js'
import Nurse from '../models/Nurse.js'
import Treatment from '../models/Treatment.js'
import Appointment from '../models/Appointment.js'

let memoryServer

export async function connectDB(uri) {
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server')
    memoryServer = await MongoMemoryServer.create()
    uri = memoryServer.getUri('glow-and-go')
  }
  await mongoose.connect(uri)
  // Wait for the unique indexes: they are what prevents double bookings.
  await Promise.all([User, Nurse, Treatment, Appointment].map((model) => model.init()))
}

export async function disconnectDB() {
  await mongoose.disconnect()
  await memoryServer?.stop()
}
