import { type NextRequest, NextResponse } from "next/server"
import { getCollection } from "@/lib/db-utils"
import { ObjectId } from "mongodb"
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

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const bloodRequests = await getCollection("bloodRequests")

    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    }

    const result = await bloodRequests.updateOne({ _id: new ObjectId(params.id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Request updated successfully" })
  } catch (error) {
    console.error("[v0] Update blood request error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const bloodRequests = await getCollection("bloodRequests")
    const result = await bloodRequests.deleteOne({ _id: new ObjectId(params.id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Request deleted successfully" })
  } catch (error) {
    console.error("[v0] Delete blood request error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
