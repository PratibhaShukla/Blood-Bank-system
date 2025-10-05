import { type NextRequest, NextResponse } from "next/server"
import { getCollection } from "@/lib/db-utils"

// Blood compatibility matrix
const compatibilityMap: Record<string, string[]> = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "AB-": ["A-", "B-", "AB-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"],
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const bloodGroup = searchParams.get("bloodGroup")
    const city = searchParams.get("city")
    const state = searchParams.get("state")

    if (!bloodGroup) {
      return NextResponse.json({ error: "Blood group is required" }, { status: 400 })
    }

    const compatibleGroups = compatibilityMap[bloodGroup] || [bloodGroup]

    const donors = await getCollection("donors")

    const query: any = {
      bloodGroup: { $in: compatibleGroups },
      isAvailable: true,
    }

    if (city) query.city = new RegExp(city, "i")
    if (state) query.state = new RegExp(state, "i")

    const results = await donors.find(query).sort({ createdAt: -1 }).limit(50).toArray()

    // Sanitize results
    const sanitizedResults = results.map((donor) => ({
      _id: donor._id,
      name: donor.name,
      bloodGroup: donor.bloodGroup,
      city: donor.city,
      state: donor.state,
      phone: donor.phone,
      isCompatible: donor.bloodGroup === bloodGroup ? "exact" : "compatible",
    }))

    return NextResponse.json({ donors: sanitizedResults, compatibleGroups })
  } catch (error) {
    console.error("[v0] Search compatible donors error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
