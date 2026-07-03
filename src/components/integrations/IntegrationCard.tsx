import { Plus } from 'lucide-react'
import type { Integration } from '../../lib/integrations'

interface IntegrationCardProps {
  integration: Integration
  connected: boolean
  onConnect: () => void
  onDisconnect: () => void
}

function StatusTag({ connected }: { connected: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        connected ? 'bg-success-bg text-success' : 'bg-bg-primary text-text-secondary'
      }`}
    >
      {connected ? 'Connected' : 'Not connected'}
    </span>
  )
}

export function IntegrationCard({
  integration,
  connected,
  onConnect,
  onDisconnect,
}: IntegrationCardProps) {
  return (
    <div className="flex h-[220px] flex-col justify-between rounded-lg border border-border-silent bg-white p-4">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div
            className="flex size-10 items-center justify-center rounded border border-border-silent text-xs font-bold text-white"
            style={{ backgroundColor: integration.logoBg }}
          >
            {integration.logo}
          </div>
          <StatusTag connected={connected} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-text-primary">{integration.name}</h3>
          <p className="mt-1 line-clamp-3 text-sm leading-5 text-text-secondary">
            {integration.description}
          </p>
        </div>
      </div>

      {connected ? (
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onDisconnect}
            className="flex-1 rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary hover:bg-[#ffefff]/80"
          >
            Disconnect
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl border-2 border-[#985798] bg-[#ffefff] px-4 py-2.5 text-base font-medium text-text-primary hover:bg-[#ffefff]/80"
          >
            Manage
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onConnect}
          className="w-full rounded-xl bg-[#fe91fe] px-4 py-2.5 text-base font-medium text-text-primary hover:bg-[#fe91fe]/90"
        >
          Connect
        </button>
      )}
    </div>
  )
}

export function IntegrationRequestCard() {
  return (
    <button
      type="button"
      className="flex h-[220px] w-full flex-col items-center justify-center gap-1 rounded-lg border border-border-silent bg-white p-4 text-center transition-colors hover:bg-bg-primary/40"
    >
      <div className="rounded-full bg-bg-primary p-3">
        <Plus className="size-6 text-text-tertiary" />
      </div>
      <p className="text-sm text-text-secondary">Click here to request new integration</p>
    </button>
  )
}
