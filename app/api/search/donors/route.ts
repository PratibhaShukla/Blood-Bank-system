import { type NextRequest, NextResponse } from "next/server"
import { getCollection } from "@/lib/db-utils"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const bloodGroup = searchParams.get("bloodGroup")
    const city = searchParams.get("city")
    const state = searchParams.get("state")
    const isAvailable = searchParams.get("isAvailable")

    const donors = await getCollection("donors")

    const query: any = {}
    if (bloodGroup && bloodGroup !== "All") query.bloodGroup = bloodGroup
    if (city) query.city = new RegExp(city, "i")
    if (state) query.state = new RegExp(state, "i")
    if (isAvailable !== null) query.isAvailable = isAvailable === "true"

    const results = await donors.find(query).sort({ createdAt: -1 }).limit(50).toArray()

    // Remove sensitive information
    const sanitizedResults = results.map((donor) => ({
      _id: donor._id,
      name: donor.name,
      bloodGroup: donor.bloodGroup,
      city: donor.city,
      state: donor.state,
      isAvailable: donor.isAvailable,
      phone: donor.phone,
    }))

    return NextResponse.json({ donors: sanitizedResults })
  } catch (error) {
    console.error("[v0] Search donors error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
