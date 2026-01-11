"use server"

import { sql } from "@/lib/db"
import { hashPassword, verifyPassword, createSession, deleteSession } from "@/lib/auth"
import { signUpSchema, signInSchema } from "@/lib/validations"
import { redirect } from "next/navigation"

export async function signUp(formData: FormData) {
  const rawData = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const result = signUpSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.errors[0].message }
  }

  const { name, email, password } = result.data

  // Check if user exists
  const existingUser = await sql`
    SELECT id FROM users WHERE email = ${email.toLowerCase()}
  `

  if (existingUser.length > 0) {
    return { error: "An account with this email already exists" }
  }

  // Create user
  const passwordHash = await hashPassword(password)
  const newUser = await sql`
    INSERT INTO users (name, email, password_hash)
    VALUES (${name}, ${email.toLowerCase()}, ${passwordHash})
    RETURNING id
  `

  await createSession(newUser[0].id)
  redirect("/dashboard")
}

export async function signIn(formData: FormData) {
  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const result = signInSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.errors[0].message }
  }

  const { email, password } = result.data

  // Find user
  const users = await sql`
    SELECT id, password_hash FROM users WHERE email = ${email.toLowerCase()}
  `

  if (users.length === 0) {
    return { error: "Invalid email or password" }
  }

  const user = users[0]
  const isValid = await verifyPassword(password, user.password_hash)

  if (!isValid) {
    return { error: "Invalid email or password" }
  }

  await createSession(user.id)
  redirect("/dashboard")
}

export async function signOut() {
  await deleteSession()
  redirect("/login")
}
