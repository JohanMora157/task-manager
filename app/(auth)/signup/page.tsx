import type { Metadata } from "next"
import { SignUpForm } from "@/components/auth/signup-form"

export const metadata: Metadata = {
  title: "Sign Up - TaskFlow",
  description: "Create your TaskFlow account",
}

export default function SignUpPage() {
  return <SignUpForm />
}
