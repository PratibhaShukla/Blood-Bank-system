import { type NextRequest, NextResponse } from "next/server"
import { getCollection } from "@/lib/db-utils"
import { jwtVerify } from "jose"

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key-change-in-production")

async function getUserFromToken(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) return null
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const donors = await getCollection("donors")

    // Check if donor already exists for this user
    const existingDonor = await donors.findOne({ userId: user.userId as string })
    if (existingDonor) {
      return NextResponse.json({ error: "Donor profile already exists" }, { status: 400 })
    }

    const donor = {
      userId: user.userId as string,
      name: data.name,
      email: data.email,
      phone: data.phone,
      bloodGroup: data.bloodGroup,
      dateOfBirth: new Date(data.dateOfBirth),
      gender: data.gender,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      medicalHistory: data.medicalHistory || "",
      isAvailable: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await donors.insertOne(donor)

    return NextResponse.json({
      message: "Donor registered successfully",
      donorId: result.insertedId,
    })
  } catch (error) {
    console.error("[v0] Donor registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const donors = await getCollection("donors")
    const donor = await donors.findOne({ userId: user.userId as string })

    if (!donor) {
      return NextResponse.json({ donor: null })
    }

    return NextResponse.json({ donor })
  } catch (error) {
    console.error("[v0] Get donor error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const donors = await getCollection("donors")

    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    }

    if (data.dateOfBirth) {
      updateData.dateOfBirth = new Date(data.dateOfBirth)
    }

    const result = await donors.updateOne({ userId: user.userId as string }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Donor not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Profile updated successfully" })
  } catch (error) {
    console.error("[v0] Update donor error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
