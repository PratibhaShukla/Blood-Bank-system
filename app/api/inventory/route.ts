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

    const inventory = await getCollection("bloodInventory")
    const items = await inventory.find().sort({ bloodGroup: 1 }).toArray()

    return NextResponse.json({ inventory: items })
  } catch (error) {
    console.error("[v0] Get inventory error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const inventory = await getCollection("bloodInventory")

    // Check if blood group already exists
    const existing = await inventory.findOne({ bloodGroup: data.bloodGroup })
    if (existing) {
      return NextResponse.json({ error: "Blood group already exists in inventory" }, { status: 400 })
    }

    const item = {
      bloodGroup: data.bloodGroup,
      unitsAvailable: Number.parseInt(data.unitsAvailable),
      lastUpdated: new Date(),
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      location: data.location || "Main Storage",
    }

    const result = await inventory.insertOne(item)

    return NextResponse.json({
      message: "Inventory item added successfully",
      itemId: result.insertedId,
    })
  } catch (error) {
    console.error("[v0] Add inventory error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
