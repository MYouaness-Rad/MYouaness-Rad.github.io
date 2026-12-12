"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Mail, Phone, MapPin, Linkedin, Send, MessageSquare } from "lucide-react"
import TerminalWindow from "./TerminalWindow"
import { useStatusBar } from "@/context/StatusBarContext"
import { config } from "@/lib/config"

interface ResumeData {
  personalInfo: {
    name: string
    email: string
    phone: string
    location: string
    linkedin: string
    github: string
    website: string
    summary: string
  }
}

interface ContactSectionProps {
  resumeData: ResumeData
}

export default function ContactSection({ resumeData }: ContactSectionProps) {
    const { setStatus } = useStatusBar()

  const [formData, setFormData] = useState({ name: "", email: "", message: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [terminalCommands, setTerminalCommands] = useState<string[]>([])
  const [showTerminal, setShowTerminal] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const addTerminalCommand = (msg: string) => {
    setTerminalCommands((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`])
  }

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsSubmitting(true)
  setShowTerminal(true)
  setTerminalCommands([])

  const addCmd = (msg: string) =>
    setTerminalCommands((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`])

  try {
    setStatus?.("Sending message...")
    addCmd(`connect --to "Mina Youaness"`)
    await new Promise((res) => setTimeout(res, 800))

    addCmd("[✔] Secure channel established")
    await new Promise((res) => setTimeout(res, 600))

    addCmd("[✔] Handshake completed")
    await new Promise((res) => setTimeout(res, 500))

    addCmd("[✔] Contact form initialized")
    await new Promise((res) => setTimeout(res, 500))

    setStatus?.("Encrypting message...")
    addCmd(`[✔] Encrypting message from <${formData.email}>...`)
    await new Promise((res) => setTimeout(res, 700))

    setStatus?.("Transmitting...")
    addCmd("[✔] Transmitting data packets...")
    await new Promise((res) => setTimeout(res, 600))

    addCmd("[✔] Signal received by Mina's inbox")
    await new Promise((res) => setTimeout(res, 500))

    // FETCH BACKEND
    const response = await fetch(
      `${config.API_BASE_URL}/api/send-email`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      }
    )

    // safely parse JSON
    const data = await response.json().catch(() => ({}))

    if (!response.ok || data.error || (data.message && data.message.includes('Failed'))) {
      throw new Error(data.error || data.message || `HTTP ${response.status}`)
    }

    // SUCCESS
    setStatus?.("Message sent successfully!")
    addCmd("------------------------------------------")
    addCmd(`👋 Hello ${formData.name} (<${formData.email}>)`)
    addCmd("   Welcome to my terminal. Your message has successfully")
    addCmd("   reached Mina Youaness.")
    addCmd("")
    addCmd("   ⚡ Transmission complete. Mina will review your request")
    addCmd("      and get back to you as soon as possible.")
    addCmd("")
    addCmd("------------------------------------------")
    await new Promise((res) => setTimeout(res, 1000))
    addCmd("exit")
    addCmd("Session closed. Thank you for reaching out!")

    setFormData({ name: "", email: "", message: "" })
    setTimeout(() => setStatus?.("Ready for next challenge"), 5000)
  } catch (error: any) {
    // CAPTURE ALL ERRORS
    const msg = error?.message || "Unknown error"
    setStatus?.("Failed to send message - See terminal for details")
    addCmd(`✗ Error: ${msg}`)
    addCmd("✗ Please try again or contact directly")
    setTimeout(() => setStatus?.("Ready for next challenge"), 5000)
  } finally {
    setIsSubmitting(false)
    addCmd("Process completed.")
  }
}



  return (
    <div
      className="transition-all duration-700 opacity-100 translate-y-0"
    >
      <div className="min-w-0">
        {/* Grid: stacks on mobile, 2 cols on large screens */}
        <div className="grid gap-3 lg:grid-cols-2">
          {/* Contact Info */}
          <div className="space-y-6 sm:space-y-8">
            <div className="editor-panel p-4 sm:p-6">
              <h3
                className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-3"
                style={{ color: "var(--text-primary)" }}
              >
                <MessageSquare className="w-5 h-5 text-[#4ec9b0]" /> Let's Connect
              </h3>
              <div className="space-y-4 sm:space-y-6">
                {/* Email */}
                <ContactItem
                  icon={<Mail className="w-5 h-5 text-[var(--vscode-green)]" />}
                  label="email"
                  value={resumeData.personalInfo.email}
                />
                {/* Phone */}
                <ContactItem
                  icon={<Phone className="w-5 h-5 text-[var(--vscode-green)]" />}
                  label="phone"
                  value={
                    <button
                      onClick={() => {
                        // Open calendar booking in new tab
                        window.open('https://calendly.com/minayouaness/30min', '_blank')
                      }}
                      className="editor-link underline"
                    >
                      Book a Call
                    </button>
                  }
                />

                {/* Location */}
                <ContactItem
                  icon={<MapPin className="w-5 h-5 text-[var(--vscode-green)]" />}
                  label="location"
                  value={resumeData.personalInfo.location}
                />
                {/* LinkedIn */}
                <ContactItem
                  icon={<Linkedin className="w-5 h-5 text-[var(--vscode-green)]" />}
                  label="linkedin"
                  value={
                    <a
                      href={resumeData.personalInfo.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editor-link"
                    >
                      View Profile
                    </a>
                  }
                />
              </div>
            </div>

            {/* Status Card */}
            <div className="editor-panel p-4 sm:p-6">
              <div className="rounded p-3 sm:p-4" style={{ backgroundColor: "var(--vscode-input-bg)" }}>
                <code className="text-xs text-[#569cd6] font-mono block mb-2">// Available for opportunities</code>
                <code className="text-xs text-[#ce9178] font-mono block">const status = "Open to new challenges";</code>
                <code className="text-xs text-[#4ec9b0] font-mono block">const responseTime = "Within 24 hours";</code>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div
            className="editor-panel p-4 sm:p-6">
            <h3
              className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-3"
              style={{ color: "var(--text-primary)" }}
            >
              <Send className="w-5 h-5 text-[#4ec9b0]" /> Send Message
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              {["name", "email"].map((field) => (
                <div key={field}>
                  <label htmlFor={`contact-${field}`} className="mb-2 block font-mono text-sm text-[var(--workspace-accent-text)]">{field}:</label>
                  <input
                    type={field === "email" ? "email" : "text"}
                    id={`contact-${field}`}
                    name={field}
                    value={formData[field as keyof typeof formData]}
                    onChange={handleInputChange}
                    placeholder={field === "email" ? "your.email@example.com" : "Your name"}
                    className="w-full rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] px-3 py-2 text-[var(--vscode-text)]"
                    required
                  />
                </div>
              ))}

              <div>
                <label htmlFor="contact-message" className="mb-2 block font-mono text-sm text-[var(--workspace-accent-text)]">message:</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={5}
                  placeholder="Tell me about your project..."
                  className="w-full rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] px-3 py-2 text-[var(--vscode-text)] resize-none"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="workspace-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" /> Send Message
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Terminal Window */}
      {showTerminal && (
        <div className="workspace-contact-feedback">
          <TerminalWindow
            title="Message Sender"
            commands={terminalCommands}
            isProcessing={isSubmitting}
            cursorBlinkSpeed={isSubmitting ? 500 : 0}
            autoCloseAfter={14000}
            onClose={() => setShowTerminal(false)}
          />
        </div>
      )}
    </div>
  )
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div
      className="flex items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-colors"
      style={{ backgroundColor: "var(--vscode-input-bg)" }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--vscode-hover)")}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "var(--vscode-input-bg)")}
    >
      <div className="p-2">{icon}</div>
      <div>
        <p className="text-[var(--workspace-accent-text)] font-mono text-xs sm:text-sm">{label}:</p>
        <p style={{ color: "var(--text-primary)" }} className="text-sm sm:text-base">
          {value}
        </p>
      </div>
    </div>
  )
}
