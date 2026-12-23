# AGENTS.md — Wor Workspace UI Specification

## 1. Layout Architecture (3 Full-Height Columns)
- **Full viewport height (`h-screen overflow-hidden`)**: No outer page scrolling. Each column scrolls internally only when its own content overflows.
- **No global top bar spanning the entire screen**: Each of the 3 columns has its own independent header from top to bottom.
  1. **Left Sidebar** (collapsible, fixed far-left)
  2. **Center Workspace** (flexible `flex-1`, displays active session / empty state)
  3. **Right Sidebar** (collapsible & expandable, fixed far-right)

---

## 2. Exact Icon Placement & Controls

### Left Sidebar Header
- **Left side**: `SquarePaddingLeft`
- **Right side**: Brand name `Wor` + badge `HARNESS`

### Right Sidebar Header
- **Left side**: `Start` button / tab label + `Plus`
- **Right side**: `(Maximize|Minimize)` + `SquarePaddingRight`

---