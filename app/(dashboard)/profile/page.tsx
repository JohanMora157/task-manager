import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { PageHeader } from "@/components/layout/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, Mail, ListTodo, CheckCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Profile - TaskFlow",
  description: "Your TaskFlow profile",
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

async function getProfileStats(userId: string) {
  const [totalResult, completedResult] = await Promise.all([
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId}`,
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId} AND status = 'done'`,
  ])

  return {
    total: Number(totalResult[0].count),
    completed: Number(completedResult[0].count),
  }
}

export default async function ProfilePage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const stats = await getProfileStats(session.user.id)
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <>
      <PageHeader title="Profile" />
      <main className="flex-1 p-6">
        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    {getInitials(session.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-2xl">{session.user.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <Mail className="h-4 w-4" />
                    {session.user.email}
                  </CardDescription>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                    <Calendar className="h-4 w-4" />
                    Joined{" "}
                    {new Date(session.user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                    <ListTodo className="h-4 w-4" />
                    <span className="text-sm">Total Tasks</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">Completed</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-1">Completion Rate</div>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-2xl font-bold">{completionRate}%</p>
                    {completionRate >= 75 && <Badge className="bg-success text-success-foreground">Great!</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  )
}
