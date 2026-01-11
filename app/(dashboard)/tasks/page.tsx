import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { PageHeader } from "@/components/layout/page-header"
import { TaskList } from "@/components/tasks/task-list"
import { TaskFilters } from "@/components/tasks/task-filters"
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog"
import type { Task } from "@/lib/types"

export const metadata: Metadata = {
  title: "Tasks - TaskFlow",
  description: "Manage your tasks",
}

interface TasksPageProps {
  searchParams: Promise<{
    status?: string
    priority?: string
    search?: string
    sort?: string
  }>
}

async function getTasks(
  userId: string,
  filters: {
    status?: string
    priority?: string
    search?: string
    sort?: string
  },
) {
  const { status, priority, search, sort } = filters

  // Usar sql.unsafe para queries dinámicas
  let query = `SELECT * FROM tasks WHERE user_id = $1`
  const params: (string | number)[] = [userId]
  let paramIndex = 2

  if (status && status !== "all") {
    query += ` AND status = $${paramIndex}`
    params.push(status)
    paramIndex++
  }

  if (priority && priority !== "all") {
    query += ` AND priority = $${paramIndex}`
    params.push(priority)
    paramIndex++
  }

  if (search) {
    query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`
    params.push(`%${search}%`)
    paramIndex++
  }

  // Sorting
  switch (sort) {
    case "due_date":
      query += ` ORDER BY due_date ASC NULLS LAST`
      break
    case "priority":
      query += ` ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END`
      break
    case "created_at":
    default:
      query += ` ORDER BY created_at DESC`
  }

  const result = await sql.unsafe(query, params)
  return result as Task[]
}
export default async function TasksPage({ searchParams }: TasksPageProps) {
  const session = await getSession()
  if (!session) redirect("/login")

  const params = await searchParams
  const tasks = await getTasks(session.user.id, params)

  return (
    <>
      <PageHeader title="Tasks">
        <CreateTaskDialog />
      </PageHeader>
      <main className="flex-1 p-6">
        <TaskFilters />
        <div className="mt-6">
          <TaskList tasks={tasks} />
        </div>
      </main>
    </>
  )
}
