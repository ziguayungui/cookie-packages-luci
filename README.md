# OpenWrt LuCI Packages

Reusable LuCI integration packages. The packages contain only the LuCI entry and dependency metadata; the management application lives in its own package repository.

## Packages

| Package | Purpose |
| --- | --- |
| `luci-app-wifi-manager` | Adds Network → Wi-Fi Manager to LuCI and opens the standalone `/wifi-manager/` application |

The Wi-Fi management pages are intentionally not reimplemented inside LuCI. Install `luci-app-wifi-manager` in addition to the Wi-Fi Manager packages from the main packages feed.
