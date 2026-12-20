# OpenWrt LuCI Packages

Reusable LuCI integration packages. The packages contain only the LuCI entry and dependency metadata; the management application lives in its own package repository.

## Packages

| Package | Purpose |
| --- | --- |
| `luci-app-wifi-manager` | Adds Network → Wi-Fi Manager and provides native LuCI pages for overview, Radio configuration, interface CRUD, confirmation and rollback |

The LuCI pages use the same `wifi.manager` API and LuCI login session as the standalone Admin One interface. Install `wifi-manager` from the main packages feed first; the native LuCI package is independent of `wifi-manager-ui`.
