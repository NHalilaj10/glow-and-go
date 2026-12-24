import Appointment from '../models/Appointment.js'
import Nurse from '../models/Nurse.js'
import Treatment from '../models/Treatment.js'
import User from '../models/User.js'
import { addDays, clinicNow } from '../lib/slots.js'

const PASSWORD = 'glowgo123'

export const DEMO_LOGINS = [
  { role: 'patient', email: 'patient@example.com', password: PASSWORD },
  { role: 'nurse', email: 'maya@example.com', password: PASSWORD },
  { role: 'admin', email: 'admin@example.com', password: PASSWORD },
]

const treatments = [
  { name: 'Classic Hydration', price: 129, durationMinutes: 45, summary: 'A simple saline drip with electrolytes for days when you feel run down.', ingredients: ['Saline', 'Electrolytes'] },
  { name: 'Energy Boost', price: 159, durationMinutes: 45, summary: 'Fluids with B vitamins, popular before a busy week.', ingredients: ['Saline', 'B-complex', 'Vitamin B12'] },
  { name: 'Immune Support', price: 169, durationMinutes: 45, summary: 'Fluids with vitamin C and zinc, a favorite in the colder months.', ingredients: ['Saline', 'Vitamin C', 'Zinc'] },
  { name: 'Recovery Drip', price: 179, durationMinutes: 60, summary: 'Fluids, electrolytes and magnesium for after a hard workout or a long trip.', ingredients: ['Saline', 'Electrolytes', 'Magnesium', 'B-complex'] },
  { name: 'Beauty Glow', price: 189, durationMinutes: 45, summary: 'Our signature drip, with biotin, vitamin C and glutathione.', ingredients: ['Saline', 'Biotin', 'Vitamin C', 'Glutathione'] },
  { name: 'Myers Cocktail', price: 199, durationMinutes: 60, summary: 'The well-known blend of B vitamins, vitamin C, magnesium and calcium.', ingredients: ['Saline', 'B-complex', 'Vitamin C', 'Magnesium', 'Calcium'] },
]

const nurses = [
  { name: 'Maya Bennett', email: 'maya@example.com', credentials: 'RN, BSN', specialty: 'Hydration & recovery', experienceYears: 8, bio: 'Maya spent six years in emergency care before moving to home visits.' },
  { name: 'Daniel Ortiz', email: 'daniel@example.com', credentials: 'RN, CRNI', specialty: 'Infusion therapy', experienceYears: 12, bio: 'Daniel is a certified infusion nurse who also trains new team members.' },
  { name: 'Priya Shah', email: 'priya@example.com', credentials: 'NP', specialty: 'Beauty & wellness', experienceYears: 10, bio: 'Priya is a nurse practitioner with a background in dermatology.' },
  { name: 'Grace Kim', email: 'grace@example.com', credentials: 'RN, BSN', specialty: 'Immune support', experienceYears: 5, bio: 'Grace worked in family medicine and is known for her calm approach with first-time patients.' },
]

export async function ensureAdmin(email, password) {
  if (!email || !password) return
  if (await User.exists({ email: email.toLowerCase() })) return
  await User.create({ name: 'Admin', email, role: 'admin', passwordHash: await User.hashPassword(password) })
}

export async function seedDemoData() {
  const passwordHash = await User.hashPassword(PASSWORD)
  await ensureAdmin('admin@example.com', PASSWORD)
  const patient = await User.create({
    name: 'Alex Demo',
    email: 'patient@example.com',
    passwordHash,
    phone: '(555) 010-0123',
    address: '12 Sample Street, Springfield',
  })

  const savedTreatments = await Treatment.create(treatments)
  const savedNurses = []
  for (const { email, ...profile } of nurses) {
    const user = await User.create({ name: profile.name, email, role: 'nurse', passwordHash })
    savedNurses.push(await Nurse.create({ ...profile, user: user.id }))
  }

  const today = clinicNow().date
  const visit = (treatment, nurse, dayOffset, time, status) => ({
    patient: patient.id,
    nurse: savedNurses[nurse].id,
    treatment: savedTreatments[treatment].id,
    treatmentName: savedTreatments[treatment].name,
    price: savedTreatments[treatment].price,
    date: addDays(today, dayOffset),
    time,
    address: patient.address,
    phone: patient.phone,
    status,
  })
  await Appointment.create([
    visit(4, 2, -21, '11:00', 'completed'),
    visit(0, 0, -9, '14:00', 'completed'),
    visit(1, 0, -1, '10:00', 'booked'), // past, so a nurse can mark it completed
    visit(5, 0, 3, '13:00', 'booked'),
  ])
}
