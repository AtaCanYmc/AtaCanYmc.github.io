# Design direction

The portfolio is drawn as a transit network. Each field of work is a line, each project is a station, and the four lines cross in İzmir. The idea comes from the work itself: open data clients for Turkish cities, transit maps, and hardware that connects one system to another.

## Rules

- **Color carries meaning.** Each line owns one color, and that color appears only on that line's track, sign, and key. Everything else is ink on the ground color.
- **One typeface.** Overpass descends from road sign lettering and covers Turkish characters. Overpass Mono is used only for install commands.
- **One bold element.** The network map leads the page. The rest stays quiet: plain headings, left-aligned text, and no decoration.
- **Rows, not cards.** Projects are stations on a continuous track. Names, descriptions, and details line up so the list can be scanned or tabbed through.
- **Sentence case.** Labels are written as normal text, without uppercase styling or numbering.

## Color

| Token | Day | Night | Use |
| :--- | :--- | :--- | :--- |
| `--ground` | `#FFFFFF` | `#0C1730` | Page background |
| `--ink` | `#0B1B3A` | `#F3F6FB` | Text, station rings, experience track |
| `--board` | `#0B1B3A` | `#060D1E` | Package board background |
| `--agents` | `#D11F4A` | `#E8446B` | Autonomous AI & Agents |
| `--serverless` | `#0067C6` | `#3D95EC` | Serverless & Full-Stack PWAs |
| `--hardware` | `#F5A300` | `#FFB524` | Hardware, ESP32 & BLE Bridges |
| `--ecosystem` | `#007A52` | `#1FA877` | CLI, SDK & MCP Ecosystem |

Text on a line color uses `--on-line`. It is dark on the hardware line and on every line at night, because white would be hard to read there.

## Motion

The map draws itself once when the page loads. Nothing else moves without a user action. The drawing is skipped when reduced motion is requested.

## Media

Project covers and videos must come from the owner. Missing media is omitted. GitHub's generated cards repeat the project text, so the page does not show them.
