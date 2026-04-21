"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function signUp(email: string, password: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Check if email already exists
  if (data?.user?.identities?.length === 0) {
    return { error: "This email is already registered. Please sign in instead." }
  }

  return { success: "Account created! Check your email for a confirmation link." }
}

export async function signIn(email: string, password: string, redirectTo: string = "/admin") {
  const supabase = await createClient()
  
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect(redirectTo)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/admin/login")
}
