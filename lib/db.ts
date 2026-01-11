import postgres from "postgres"

export const sql = postgres(process.env.DATABASE_URL!)


export type User = {
  id: string
  email: string
  name: string
  password_hash: string
  avatar_url: string | null
  created_at: Date
  updated_at: Date
}

export type Task = {
  id: string
  user_id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "done"
  priority: "low" | "medium" | "high"
  due_date: string | null
  tags: string[] | null
  created_at: Date
  updated_at: Date
}

export type Session = {
  id: string
  user_id: string
  expires_at: Date
  created_at: Date
}
