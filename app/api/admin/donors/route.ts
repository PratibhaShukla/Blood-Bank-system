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

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const bloodGroup = searchParams.get("bloodGroup")
    const isAvailable = searchParams.get("isAvailable")

    const donors = await getCollection("donors")

    const query: any = {}
    if (bloodGroup && bloodGroup !== "All") query.bloodGroup = bloodGroup
    if (isAvailable) query.isAvailable = isAvailable === "true"

    const donorsList = await donors.find(query).sort({ createdAt: -1 }).limit(100).toArray()

    return NextResponse.json({ donors: donorsList })
  } catch (error) {
    console.error("[v0] Get donors error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
