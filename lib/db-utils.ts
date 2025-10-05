import clientPromise from "./mongodb"

export async function getDatabase() {
  try {
    const client = await clientPromise
    return client.db("bloodbank")
  } catch (error) {
    console.log("[v0] Database connection error:", error)
    throw error
  }
}

export async function getCollection(collectionName: string) {
  try {
    const db = await getDatabase()
    return db.collection(collectionName)
  } catch (error) {
    console.log("[v0] Collection access error:", error)
    throw error
  }
}
