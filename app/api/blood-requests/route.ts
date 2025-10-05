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
    const bloodRequests = await getCollection("bloodRequests")

    const bloodRequest = {
      patientName: data.patientName,
      bloodGroup: data.bloodGroup,
      unitsRequired: Number.parseInt(data.unitsRequired),
      hospitalName: data.hospitalName,
      city: data.city,
      state: data.state,
      contactPerson: data.contactPerson,
      contactPhone: data.contactPhone,
      urgency: data.urgency,
      status: "pending",
      requestedBy: user.userId as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await bloodRequests.insertOne(bloodRequest)

    return NextResponse.json({
      message: "Blood request created successfully",
      requestId: result.insertedId,
    })
  } catch (error) {
    console.error("[v0] Blood request creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const bloodGroup = searchParams.get("bloodGroup")

    const bloodRequests = await getCollection("bloodRequests")

    const query: any = {}
    if (status) query.status = status
    if (bloodGroup) query.bloodGroup = bloodGroup

    const requests = await bloodRequests.find(query).sort({ createdAt: -1 }).limit(50).toArray()

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("[v0] Get blood requests error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
