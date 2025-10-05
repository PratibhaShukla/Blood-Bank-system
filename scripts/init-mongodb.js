import { MongoClient } from "mongodb"

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb+srv://nileshmongodb:Nilesh7054@tardiverse.cbaln2t.mongodb.net/bloodbank"

async function initializeDatabase() {
  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("[v0] Connected to MongoDB")

    const db = client.db()

    // Create indexes for users collection
    console.log("[v0] Creating indexes for users collection...")
    await db.collection("users").createIndex({ email: 1 }, { unique: true })

    // Create indexes for donors collection
    console.log("[v0] Creating indexes for donors collection...")
    await db.collection("donors").createIndex({ userId: 1 }, { unique: true })
    await db.collection("donors").createIndex({ bloodGroup: 1 })
    await db.collection("donors").createIndex({ city: 1 })
    await db.collection("donors").createIndex({ isAvailable: 1 })

    // Create indexes for blood requests collection
    console.log("[v0] Creating indexes for bloodRequests collection...")
    await db.collection("bloodRequests").createIndex({ bloodGroup: 1 })
    await db.collection("bloodRequests").createIndex({ status: 1 })
    await db.collection("bloodRequests").createIndex({ urgency: 1 })
    await db.collection("bloodRequests").createIndex({ createdAt: -1 })

    // Create indexes for blood inventory collection
    console.log("[v0] Creating indexes for bloodInventory collection...")
    await db.collection("bloodInventory").createIndex({ bloodGroup: 1 }, { unique: true })
    await db.collection("bloodInventory").createIndex({ expiryDate: 1 })

    // Create indexes for donations collection
    console.log("[v0] Creating indexes for donations collection...")
    await db.collection("donations").createIndex({ donorId: 1 })
    await db.collection("donations").createIndex({ donationDate: -1 })
    await db.collection("donations").createIndex({ status: 1 })

    // Seed initial blood inventory data
    console.log("[v0] Seeding initial blood inventory...")
    const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

    for (const bloodGroup of bloodGroups) {
      await db.collection("bloodInventory").updateOne(
        { bloodGroup },
        {
          $setOnInsert: {
            bloodGroup,
            unitsAvailable: 0,
            lastUpdated: new Date(),
            expiryDate: new Date(Date.now() + 42 * 24 * 60 * 60 * 1000), // 42 days from now
            location: "Main Blood Bank",
            status: "low",
          },
        },
        { upsert: true },
      )
    }

    // Create admin user if it doesn't exist
    console.log("[v0] Creating default admin user...")
    const bcrypt = await import("bcryptjs")
    const hashedPassword = await bcrypt.hash("admin123", 10)

    await db.collection("users").updateOne(
      { email: "admin@bloodbank.com" },
      {
        $setOnInsert: {
          email: "admin@bloodbank.com",
          password: hashedPassword,
          name: "System Administrator",
          role: "admin",
          createdAt: new Date(),
        },
      },
      { upsert: true },
    )

    console.log("[v0] ✅ Database initialization completed successfully!")
    console.log("[v0] Default admin credentials:")
    console.log("[v0]   Email: admin@bloodbank.com")
    console.log("[v0]   Password: admin123")
    console.log("[v0] ⚠️  Please change the admin password after first login!")
  } catch (error) {
    console.error("[v0] Error initializing database:", error)
    throw error
  } finally {
    await client.close()
    console.log("[v0] MongoDB connection closed")
  }
}

initializeDatabase()
  .then(() => {
    console.log("[v0] Script completed")
    process.exit(0)
  })
  .catch((error) => {
    console.error("[v0] Script failed:", error)
    process.exit(1)
  })
