"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Droplet, Plus, Edit, Trash2, ArrowLeft, Package } from "lucide-react"
import Link from "next/link"

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export default function InventoryManagementPage() {
  const router = useRouter()
  const [inventory, setInventory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [formData, setFormData] = useState({
    bloodGroup: "",
    unitsAvailable: "",
    location: "Main Storage",
    expiryDate: "",
  })

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory")
      if (!response.ok) {
        router.push("/login")
        return
      }
      const data = await response.json()
      setInventory(data.inventory || [])
    } catch (error) {
      console.error("[v0] Error fetching inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingItem ? `/api/inventory/${editingItem._id}` : "/api/inventory"
      const method = editingItem ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setDialogOpen(false)
        setEditingItem(null)
        setFormData({ bloodGroup: "", unitsAvailable: "", location: "Main Storage", expiryDate: "" })
        fetchInventory()
      }
    } catch (error) {
      console.error("[v0] Error saving inventory:", error)
    }
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setFormData({
      bloodGroup: item.bloodGroup,
      unitsAvailable: item.unitsAvailable.toString(),
      location: item.location || "Main Storage",
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split("T")[0] : "",
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return

    try {
      const response = await fetch(`/api/inventory/${id}`, { method: "DELETE" })
      if (response.ok) {
        fetchInventory()
      }
    } catch (error) {
      console.error("[v0] Error deleting inventory:", error)
    }
  }

  const getStockLevel = (units: number) => {
    if (units === 0) return { label: "Out of Stock", variant: "destructive" as const }
    if (units < 5) return { label: "Low Stock", variant: "default" as const }
    return { label: "In Stock", variant: "secondary" as const }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Droplet className="h-12 w-12 animate-pulse text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Admin Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">Blood Inventory Management</h1>
            <p className="text-muted-foreground">Manage blood stock levels and expiry dates</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingItem(null)
                  setFormData({ bloodGroup: "", unitsAvailable: "", location: "Main Storage", expiryDate: "" })
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Blood Stock
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingItem ? "Edit" : "Add"} Blood Stock</DialogTitle>
                <DialogDescription>{editingItem ? "Update" : "Add new"} blood inventory information</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bloodGroup">Blood Group *</Label>
                  <Select
                    value={formData.bloodGroup}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, bloodGroup: value }))}
                    disabled={!!editingItem}
                  >
                    <SelectTrigger id="bloodGroup">
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodGroups.map((group) => (
                        <SelectItem key={group} value={group}>
                          {group}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unitsAvailable">Units Available *</Label>
                  <Input
                    id="unitsAvailable"
                    type="number"
                    min="0"
                    value={formData.unitsAvailable}
                    onChange={(e) => setFormData((prev) => ({ ...prev, unitsAvailable: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Storage Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, expiryDate: e.target.value }))}
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingItem ? "Update" : "Add"} Stock
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {inventory.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No inventory items yet. Add your first blood stock.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {inventory.map((item) => {
              const stockLevel = getStockLevel(item.unitsAvailable)
              return (
                <Card key={item._id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Droplet className="h-6 w-6 text-primary" />
                        <CardTitle className="text-2xl font-mono">{item.bloodGroup}</CardTitle>
                      </div>
                      <Badge variant={stockLevel.variant}>{stockLevel.label}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-3xl font-bold">{item.unitsAvailable}</p>
                      <p className="text-sm text-muted-foreground">Units Available</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">{item.location}</p>
                      </div>
                      {item.expiryDate && (
                        <div>
                          <p className="text-muted-foreground">Expiry Date</p>
                          <p className="font-medium">{new Date(item.expiryDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-muted-foreground">Last Updated</p>
                        <p className="font-medium">{new Date(item.lastUpdated).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-transparent"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-transparent text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => handleDelete(item._id)}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
