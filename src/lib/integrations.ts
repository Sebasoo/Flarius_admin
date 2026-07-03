export interface Integration {
  id: string
  name: string
  description: string
  logo: string
  logoBg: string
  connected: boolean
}

export const INTEGRATIONS: Integration[] = [
  {
    id: 'sap',
    name: 'SAP for Business',
    description:
      'Integrate business processes across finance, supply chain, procurement, sales, and human resources',
    logo: 'SAP',
    logoBg: '#0070f2',
    connected: true,
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    description:
      'Manage customer support tickets, streamline communication and improve response time',
    logo: 'Z',
    logoBg: '#03363d',
    connected: false,
  },
  {
    id: 'dato',
    name: 'Dato CMS',
    description:
      'Manage and deliver content efficiently across your applications with a flexible content platform',
    logo: 'D',
    logoBg: '#ff7751',
    connected: false,
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    description:
      'Streamline team communication, share updates, and collaborate effectively within your organization',
    logo: 'T',
    logoBg: '#6264a7',
    connected: false,
  },
]

const STORAGE_KEY = 'flarius_integrations'

export function loadIntegrationState(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return Object.fromEntries(INTEGRATIONS.map((i) => [i.id, i.connected]))
    }
    return JSON.parse(raw) as Record<string, boolean>
  } catch {
    return Object.fromEntries(INTEGRATIONS.map((i) => [i.id, i.connected]))
  }
}

export function saveIntegrationState(state: Record<string, boolean>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
