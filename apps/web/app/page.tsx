'use client'
import { Button } from '@core/ui'
import { useState } from 'react'

export default function HomePage() {
  const [loading, setLoading] = useState(false)

  return (
    <main className="p-12 space-y-6">
      <h1 className="text-2xl font-bold">Button Demo</h1>

      {/* Variants */}
      <div className="flex gap-3">
        <Button label="Primary"   variant="primary" />
        <Button label="Secondary" variant="secondary" />
        <Button label="Danger"    variant="danger" />
        <Button label="Ghost"     variant="ghost" />
      </div>

      {/* Sizes */}
      <div className="flex items-center gap-3">
        <Button label="Small"  size="sm" />
        <Button label="Medium" size="md" />
        <Button label="Large"  size="lg" />
      </div>

      {/* States */}
      <div className="flex gap-3">
        <Button label="Disabled" disabled />
        <Button
          label={loading ? 'Loading...' : 'Click me'}
          loading={loading}
          onClick={() => {
            setLoading(true)
            setTimeout(() => setLoading(false), 2000)
          }}
        />
      </div>
    </main>
  )
}
