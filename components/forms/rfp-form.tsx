"use client"

import { useState } from "react"
import { Loader2, CheckCircle2 } from "lucide-react"
import { usePathname } from "next/navigation"

// Generic RFP / inquiry form. Posts to /api/form-submissions with the given
// form_type so the admin inbox can bucket it. Used on /meetings, /weddings,
// /contact, etc.
export function RfpForm({
  formType,
  eventTypes,
}: {
  formType: string
  eventTypes?: string[]
}) {
  const pathname = usePathname()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const form = e.currentTarget
    const fd = new FormData(form)
    const payload = {
      form_type: formType,
      name: (fd.get("name") as string) || null,
      email: (fd.get("email") as string) || null,
      phone: (fd.get("phone") as string) || null,
      company: (fd.get("company") as string) || null,
      message: (fd.get("message") as string) || null,
      page_path: pathname || null,
      data: {
        event_type: fd.get("event_type") || null,
        attendance: fd.get("attendance") || null,
      },
    }
    try {
      const res = await fetch("/api/form-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || `Submit failed (${res.status})`)
      }
      setSubmitted(true)
      form.reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center py-8">
        <CheckCircle2 className="h-10 w-10 text-primary mb-3" />
        <h3 className="font-serif text-xl font-medium mb-2">We&apos;ve got it.</h3>
        <p className="text-muted-foreground text-sm max-w-md">
          Thanks for reaching out — our team will follow up within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 text-sm text-primary hover:underline"
        >
          Send another request
        </button>
      </div>
    )
  }

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">Name *</label>
          <input
            name="name"
            type="text"
            required
            className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Company</label>
          <input
            name="company"
            type="text"
            className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            placeholder="Company name"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">Email *</label>
          <input
            name="email"
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            placeholder="your@email.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Phone</label>
          <input
            name="phone"
            type="tel"
            className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            placeholder="(555) 000-0000"
          />
        </div>
      </div>

      {eventTypes && eventTypes.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Event type</label>
            <select
              name="event_type"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            >
              {eventTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Expected attendance</label>
            <select
              name="attendance"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            >
              <option>1-50</option>
              <option>51-100</option>
              <option>101-250</option>
              <option>251-500</option>
              <option>500+</option>
            </select>
          </div>
        </div>
      ) : null}

      <div>
        <label className="block text-sm font-medium mb-2">Details</label>
        <textarea
          name="message"
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
          placeholder="Tell us more..."
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="w-full px-6 py-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {submitting ? "Sending…" : "Submit request"}
      </button>
    </form>
  )
}
