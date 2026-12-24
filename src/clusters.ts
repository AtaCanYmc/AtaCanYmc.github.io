import type { ClusterId } from './types/portfolio';

export const clusters: { id: ClusterId; number: string; label: string }[] = [
  { id: 'agents', number: '01', label: 'Autonomous AI & Agents' },
  { id: 'serverless', number: '02', label: 'Serverless & Full-Stack PWAs' },
  { id: 'hardware', number: '03', label: 'Hardware, ESP32 & BLE Bridges' },
  { id: 'ecosystem', number: '04', label: 'CLI, SDK & MCP Ecosystem' },
];
