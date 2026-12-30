import type { ClusterId } from './types/portfolio';

export const clusters: { id: ClusterId; label: string }[] = [
  { id: 'agents', label: 'Autonomous AI & Agents' },
  { id: 'serverless', label: 'Serverless & Full-Stack PWAs' },
  { id: 'hardware', label: 'Hardware, ESP32 & BLE Bridges' },
  { id: 'ecosystem', label: 'CLI, SDK & MCP Ecosystem' },
];
