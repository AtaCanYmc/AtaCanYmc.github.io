# Design direction

The page opens with sentences, not project names. Each one says what a project does, in large type, and the pointed line lights up. The work is the visual, so nothing decorates it.

## Rules

- **Sentences lead.** The opening list is written by hand in the `headlines` key of `src/data/featured.json`. Each sentence starts with a verb, states one real capability, and fits on one line on a desktop screen.
- **One lit line.** The accent marks what the visitor points at or focuses. When nothing is pointed at, the first sentence is lit. Touch screens show every sentence in full ink.
- **One typeface.** Bricolage Grotesque is used for everything, in regular and semibold. Install commands use the system monospace font.
- **Quiet index.** Below the sentences, projects, packages, and experience are plain rows with thin rules. No cards, icons, numbering, or uppercase labels.

## Color

| Token | Light | Dark | Use |
| :--- | :--- | :--- | :--- |
| `--ground` | `#FBF8F7` | `#17120F` | Page background |
| `--raised` | `#F1E9E5` | `#261D18` | Buttons and filters |
| `--ink` | `#221611` | `#F6E9DD` | Main text |
| `--muted` | `#6D594E` | `#B39E8E` | Secondary text |
| `--quiet` | `#927C70` | `#8A7567` | Unlit sentences and underlines. Too light for small text. |
| `--lit` | `#C2410C` | `#FF9A5C` | Pointed, focused, and first sentence |

## Motion

Color changes on hover are the only motion. They are disabled when reduced motion is requested.

## Media

Project covers and videos must come from the owner. Missing media is omitted. GitHub's generated cards repeat the project text, so the page does not show them.
