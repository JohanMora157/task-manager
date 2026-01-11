import type { Metadata } from "next"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { PageHeader } from "@/components/layout/page-header"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { RecentTasks } from "@/components/dashboard/recent-tasks"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Dashboard - TaskFlow",
  description: "Your TaskFlow dashboard",
}

async function getDashboardData(userId: string) {
  const today = new Date().toISOString().split("T")[0]

  const [totalResult, dueTodayResult, overdueResult, completedResult, recentTasks] = await Promise.all([
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId}`,
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId} AND due_date = ${today} AND status != 'done'`,
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId} AND due_date < ${today} AND status != 'done'`,
    sql`SELECT COUNT(*) as count FROM tasks WHERE user_id = ${userId} AND status = 'done'`,
    sql`SELECT * FROM tasks WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 5`,
  ])

  return {
    total: Number(totalResult[0].count),
    dueToday: Number(dueTodayResult[0].count),
    overdue: Number(overdueResult[0].count),
    completed: Number(completedResult[0].count),
    recentTasks,
  }
}

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const data = await getDashboardData(session.user.id)

  return (
    <>
      <PageHeader title="Dashboard" />
      <main className="flex-1 p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Welcome back, {session.user.name.split(" ")[0]}!</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your tasks today.</p>
        </div>

        <DashboardStats total={data.total} dueToday={data.dueToday} overdue={data.overdue} completed={data.completed} />

        <div className="mt-8">
          <RecentTasks tasks={data.recentTasks} />
        </div>
      </main>
    </>
  )
}
