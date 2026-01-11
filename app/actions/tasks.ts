"use server"

import { sql } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { taskSchema } from "@/lib/validations"
import { revalidatePath } from "next/cache"

export async function createTask(formData: FormData) {
  const session = await requireAuth()

  const rawData = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    status: (formData.get("status") as string) || "todo",
    priority: (formData.get("priority") as string) || "medium",
    dueDate: (formData.get("dueDate") as string) || null,
    tags: formData.get("tags")
      ? (formData.get("tags") as string)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : null,
  }

  const result = taskSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.errors[0].message }
  }

  const { title, description, status, priority, dueDate, tags } = result.data

  await sql`
    INSERT INTO tasks (user_id, title, description, status, priority, due_date, tags)
    VALUES (${session.user.id}, ${title}, ${description}, ${status}, ${priority}, ${dueDate || null}, ${tags || null})
  `

  revalidatePath("/dashboard")
  revalidatePath("/tasks")
  return { success: true }
}

export async function updateTask(taskId: string, formData: FormData) {
  const session = await requireAuth()

  const rawData = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    status: formData.get("status") as string,
    priority: formData.get("priority") as string,
    dueDate: (formData.get("dueDate") as string) || null,
    tags: formData.get("tags")
      ? (formData.get("tags") as string)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : null,
  }

  const result = taskSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.errors[0].message }
  }

  const { title, description, status, priority, dueDate, tags } = result.data

  await sql`
    UPDATE tasks 
    SET title = ${title}, 
        description = ${description}, 
        status = ${status}, 
        priority = ${priority}, 
        due_date = ${dueDate || null}, 
        tags = ${tags || null},
        updated_at = NOW()
    WHERE id = ${taskId} AND user_id = ${session.user.id}
  `

  revalidatePath("/dashboard")
  revalidatePath("/tasks")
  return { success: true }
}

export async function deleteTask(taskId: string) {
  const session = await requireAuth()

  await sql`
    DELETE FROM tasks WHERE id = ${taskId} AND user_id = ${session.user.id}
  `

  revalidatePath("/dashboard")
  revalidatePath("/tasks")
  return { success: true }
}

export async function updateTaskStatus(taskId: string, status: string) {
  const session = await requireAuth()

  await sql`
    UPDATE tasks 
    SET status = ${status}, updated_at = NOW()
    WHERE id = ${taskId} AND user_id = ${session.user.id}
  `

  revalidatePath("/dashboard")
  revalidatePath("/tasks")
  return { success: true }
}
