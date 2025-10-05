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

    const [donors, bloodRequests, inventory] = await Promise.all([
      getCollection("donors"),
      getCollection("bloodRequests"),
      getCollection("bloodInventory"),
    ])

    const [totalDonors, availableDonors, totalRequests, pendingRequests, inventoryItems] = await Promise.all([
      donors.countDocuments(),
      donors.countDocuments({ isAvailable: true }),
      bloodRequests.countDocuments(),
      bloodRequests.countDocuments({ status: "pending" }),
      inventory.find().toArray(),
    ])

    // Calculate total units in inventory
    const totalUnits = inventoryItems.reduce((sum, item) => sum + item.unitsAvailable, 0)

    // Get blood group distribution
    const bloodGroupDistribution = await donors
      .aggregate([
        {
          $group: {
            _id: "$bloodGroup",
            count: { $sum: 1 },
          },
        },
      ])
      .toArray()

    return NextResponse.json({
      stats: {
        totalDonors,
        availableDonors,
        totalRequests,
        pendingRequests,
        totalUnits,
        bloodGroupDistribution,
      },
    })
  } catch (error) {
    console.error("[v0] Get admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
