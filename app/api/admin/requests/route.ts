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

    const bloodRequests = await getCollection("bloodRequests")
    const requests = await bloodRequests.find().sort({ createdAt: -1 }).limit(100).toArray()

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("[v0] Get requests error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
