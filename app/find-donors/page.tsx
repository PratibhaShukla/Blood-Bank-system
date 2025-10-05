"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Droplet, Search, MapPin, Phone, ArrowLeft } from "lucide-react"
import Link from "next/link"

const bloodGroups = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export default function FindDonorsPage() {
  const [searchType, setSearchType] = useState<"basic" | "compatible">("basic")
  const [donors, setDonors] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [compatibleGroups, setCompatibleGroups] = useState<string[]>([])
  const [filters, setFilters] = useState({
    bloodGroup: "",
    city: "",
    state: "",
    isAvailable: "true",
  })

  const handleSearch = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.bloodGroup && filters.bloodGroup !== "All") params.append("bloodGroup", filters.bloodGroup)
      if (filters.city) params.append("city", filters.city)
      if (filters.state) params.append("state", filters.state)
      if (searchType === "basic") params.append("isAvailable", filters.isAvailable)

      const endpoint = searchType === "basic" ? "/api/search/donors" : "/api/search/compatible"
      const response = await fetch(`${endpoint}?${params}`)
      const data = await response.json()

      setDonors(data.donors || [])
      if (data.compatibleGroups) {
        setCompatibleGroups(data.compatibleGroups)
      }
    } catch (error) {
      console.error("[v0] Search error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Droplet className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">BloodBank</span>
            </Link>
            <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Find Blood Donors</h1>
          <p className="text-muted-foreground">Search for available donors by blood group and location</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Search Filters</CardTitle>
              <CardDescription>Refine your donor search</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={searchType} onValueChange={(v) => setSearchType(v as "basic" | "compatible")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="compatible">Compatible</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-2">
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Select
                  value={filters.bloodGroup}
                  onValueChange={(value) => setFilters((prev) => ({ ...prev, bloodGroup: value }))}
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
                {searchType === "compatible" && compatibleGroups.length > 0 && (
                  <p className="text-xs text-muted-foreground">Compatible groups: {compatibleGroups.join(", ")}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="Enter city"
                  value={filters.city}
                  onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  placeholder="Enter state"
                  value={filters.state}
                  onChange={(e) => setFilters((prev) => ({ ...prev, state: e.target.value }))}
                />
              </div>

              {searchType === "basic" && (
                <div className="space-y-2">
                  <Label htmlFor="availability">Availability</Label>
                  <Select
                    value={filters.isAvailable}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, isAvailable: value }))}
                  >
                    <SelectTrigger id="availability">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Available Only</SelectItem>
                      <SelectItem value="false">All Donors</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button onClick={handleSearch} className="w-full" disabled={loading}>
                <Search className="mr-2 h-4 w-4" />
                {loading ? "Searching..." : "Search Donors"}
              </Button>
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Search Results</CardTitle>
                <CardDescription>
                  {donors.length > 0 ? `Found ${donors.length} donor(s)` : "No results yet"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {donors.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Search className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>Use the filters to search for donors</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {donors.map((donor) => (
                      <div key={donor._id} className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                            <Droplet className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{donor.name}</p>
                              {donor.isCompatible && (
                                <Badge variant={donor.isCompatible === "exact" ? "default" : "secondary"}>
                                  {donor.isCompatible === "exact" ? "Exact Match" : "Compatible"}
                                </Badge>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {donor.city}, {donor.state}
                              </span>
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {donor.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className="mb-2 font-mono text-base">
                            {donor.bloodGroup}
                          </Badge>
                          {donor.isAvailable !== undefined && (
                            <p className="text-xs text-muted-foreground">
                              {donor.isAvailable ? "Available" : "Unavailable"}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
