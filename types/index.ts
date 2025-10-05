export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"

export interface User {
  _id?: string
  email: string
  password: string
  role: "donor" | "admin" | "user"
  createdAt: Date
}

export interface Donor {
  _id?: string
  userId: string
  name: string
  email: string
  phone: string
  bloodGroup: BloodGroup
  dateOfBirth: Date
  gender: "male" | "female" | "other"
  address: string
  city: string
  state: string
  pincode: string
  lastDonationDate?: Date
  medicalHistory?: string
  isAvailable: boolean
  createdAt: Date
  updatedAt: Date
}

export interface BloodRequest {
  _id?: string
  patientName: string
  bloodGroup: BloodGroup
  unitsRequired: number
  hospitalName: string
  city: string
  state: string
  contactPerson: string
  contactPhone: string
  urgency: "critical" | "urgent" | "normal"
  status: "pending" | "fulfilled" | "cancelled"
  requestedBy: string
  createdAt: Date
  updatedAt: Date
}

export interface BloodInventory {
  _id?: string
  bloodGroup: BloodGroup
  unitsAvailable: number
  lastUpdated: Date
  expiryDate: Date
  location: string
}

export interface Donation {
  _id?: string
  donorId: string
  donorName: string
  bloodGroup: BloodGroup
  units: number
  donationDate: Date
  location: string
  status: "completed" | "scheduled" | "cancelled"
  createdAt: Date
}
