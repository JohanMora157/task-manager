import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { PageHeader } from "@/components/layout/page-header"
import { SettingsForm } from "@/components/settings/settings-form"
import { DeleteAccountSection } from "@/components/settings/delete-account-section"

export const metadata: Metadata = {
  title: "Settings - TaskFlow",
  description: "Manage your TaskFlow settings",
}

export default async function SettingsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  return (
    <>
      <PageHeader title="Settings" />
      <main className="flex-1 p-6">
        <div className="max-w-2xl space-y-6">
          <SettingsForm user={session.user} />
          <DeleteAccountSection />
        </div>
      </main>
    </>
  )
}
