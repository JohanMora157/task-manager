"use server"

import { sql } from "@/lib/db"
import { requireAuth, deleteSession } from "@/lib/auth"
import { updateProfileSchema } from "@/lib/validations"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function updateProfile(formData: FormData) {
  const session = await requireAuth()

  const rawData = {
    name: formData.get("name") as string,
  }

  const result = updateProfileSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.errors[0].message }
  }

  const { name } = result.data

  await sql`
    UPDATE users 
    SET name = ${name}, updated_at = NOW()
    WHERE id = ${session.user.id}
  `

  revalidatePath("/profile")
  revalidatePath("/settings")
  return { success: true }
}

export async function deleteAccount() {
  const session = await requireAuth()

  // Delete all user data (cascade will handle tasks and sessions)
  await sql`DELETE FROM users WHERE id = ${session.user.id}`

  await deleteSession()
  redirect("/")
}
