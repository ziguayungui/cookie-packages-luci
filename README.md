# OpenWrt LuCI Packages

Reusable LuCI integration packages. The Wi-Fi Manager pages live inside LuCI and call the shared `wifi.manager` backend; the standalone Admin One interface remains available from the main packages repository.

## Packages

| Package | Purpose |
| --- | --- |
| `luci-app-wifi-manager` | Adds Network → Wi-Fi Manager and provides native LuCI pages for overview, Radio configuration, interface CRUD, confirmation and rollback |

The LuCI pages use the same `wifi.manager` API and LuCI login session as the standalone Admin One interface. Install `wifi-manager` from the main packages feed first; the native LuCI package is independent of `wifi-manager-ui`.

The page validates SSID byte length/control characters and password range/ASCII before submitting, shows server validation/conflict errors inside the open dialog, filters restricted/DFS channels and mode-incompatible widths, shows a server-time countdown, and supports confirmation, rollback and automatic timeout recovery. Version `0.1.0-r7` was verified on the FiberHome ARM lab unit inside the existing LuCI session (the browser never navigates to `/wifi-manager/`).
