import { useState } from 'react'
import {
  IntegrationCard,
  IntegrationRequestCard,
} from '../components/integrations/IntegrationCard'
import {
  INTEGRATIONS,
  loadIntegrationState,
  saveIntegrationState,
} from '../lib/integrations'

export function Integrations() {
  const [connected, setConnected] = useState(loadIntegrationState)

  const toggleConnect = (id: string, value: boolean) => {
    setConnected((prev) => {
      const next = { ...prev, [id]: value }
      saveIntegrationState(next)
      return next
    })
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <h1 className="text-2xl font-semibold leading-8 text-text-primary">Integrations</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {INTEGRATIONS.map((integration) => (
          <IntegrationCard
            key={integration.id}
            integration={integration}
            connected={connected[integration.id] ?? integration.connected}
            onConnect={() => toggleConnect(integration.id, true)}
            onDisconnect={() => toggleConnect(integration.id, false)}
          />
        ))}
        <IntegrationRequestCard />
      </div>
    </div>
  )
}
