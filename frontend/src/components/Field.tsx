import { type ReactNode } from 'react'

export default function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#3B2A1E] uppercase tracking-wider">
        {label} {required && <span className="text-[#A96F44]">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-[#C46050] mt-1">{error}</p>}
    </div>
  )
}
