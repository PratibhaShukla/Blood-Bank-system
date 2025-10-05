"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Droplet, Users, AlertCircle, Package, LogOut, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function AdminDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [donors, setDonors] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, donorsRes, requestsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/donors"),
        fetch("/api/admin/requests"),
      ])

      if (!statsRes.ok) {
        router.push("/login")
        return
      }

      const [statsData, donorsData, requestsData] = await Promise.all([
        statsRes.json(),
        donorsRes.json(),
        requestsRes.json(),
      ])

      setStats(statsData.stats)
      setDonors(donorsData.donors || [])
      setRequests(requestsData.requests || [])
    } catch (error) {
      console.error("[v0] Error fetching admin data:", error)
      router.push("/login")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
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
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Droplet className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">BloodBank Admin</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage blood bank operations and monitor system health</p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Donors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalDonors || 0}</div>
              <p className="text-xs text-muted-foreground">{stats?.availableDonors || 0} available</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blood Requests</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalRequests || 0}</div>
              <p className="text-xs text-muted-foreground">{stats?.pendingRequests || 0} pending</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inventory Units</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUnits || 0}</div>
              <p className="text-xs text-muted-foreground">Total units available</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Good</div>
              <p className="text-xs text-muted-foreground">All systems operational</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="donors" className="space-y-6">
          <TabsList>
            <TabsTrigger value="donors">Donors</TabsTrigger>
            <TabsTrigger value="requests">Blood Requests</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="donors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Registered Donors</CardTitle>
                <CardDescription>Manage and view all registered blood donors</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {donors.length === 0 ? (
                    <p className="text-center text-muted-foreground">No donors registered yet</p>
                  ) : (
                    <div className="space-y-2">
                      {donors.slice(0, 10).map((donor) => (
                        <div key={donor._id} className="flex items-center justify-between rounded-lg border p-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <Droplet className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{donor.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {donor.city}, {donor.state}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <Badge variant="outline" className="font-mono">
                              {donor.bloodGroup}
                            </Badge>
                            <Badge variant={donor.isAvailable ? "default" : "secondary"}>
                              {donor.isAvailable ? "Available" : "Unavailable"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Blood Requests</CardTitle>
                <CardDescription>Monitor and manage blood requirement requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requests.length === 0 ? (
                    <p className="text-center text-muted-foreground">No blood requests yet</p>
                  ) : (
                    <div className="space-y-2">
                      {requests.slice(0, 10).map((request) => (
                        <div key={request._id} className="flex items-center justify-between rounded-lg border p-4">
                          <div>
                            <p className="font-medium">{request.patientName}</p>
                            <p className="text-sm text-muted-foreground">
                              {request.hospitalName} - {request.city}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-mono font-bold text-primary">{request.bloodGroup}</p>
                              <p className="text-sm text-muted-foreground">{request.unitsRequired} units</p>
                            </div>
                            <Badge
                              variant={
                                request.urgency === "critical"
                                  ? "destructive"
                                  : request.urgency === "urgent"
                                    ? "default"
                                    : "secondary"
                              }
                            >
                              {request.urgency}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Blood Inventory</CardTitle>
                  <CardDescription>Current blood stock levels</CardDescription>
                </div>
                <Button asChild>
                  <Link href="/admin/inventory">Manage Inventory</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-center text-muted-foreground">View detailed inventory management</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Blood Group Distribution</CardTitle>
                <CardDescription>Donor distribution by blood group</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats?.bloodGroupDistribution?.map((item: any) => (
                    <div key={item._id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Droplet className="h-4 w-4 text-primary" />
                        <span className="font-mono font-medium">{item._id}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-2 w-32 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full bg-primary"
                            style={{
                              width: `${(item.count / (stats?.totalDonors || 1)) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="w-12 text-right text-sm font-medium">{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
