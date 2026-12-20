# OpenWrt LuCI Packages

Reusable LuCI integration packages. `luci-app-wifi-manager` is the primary Wi-Fi management frontend and runs entirely inside LuCI using the shared `wifi.manager` backend.

## Packages

| Package | Purpose |
| --- | --- |
| `luci-app-wifi-manager` | Network → Wi-Fi Manager: Radio settings and Wi-Fi interface CRUD inside LuCI, with confirmation and rollback |

Dependency: `luci-base` + `wifi-manager` from `cookie-packages`. It does not depend on the discontinued standalone `wifi-manager-ui`.

## Radio parameters (matches the requested GL.iNet-style model)

The Radio dialog now exposes:

- **工作频率** — read-only 2.4 GHz / 5 GHz band of the Radio;
- **无线模式** — capabilities-driven choices: `11g/n/ax`, `11g/n`, `11g` on 2.4 GHz; `11a/n/ac/ax`, `11a/n/ac`, `11a/n`, `11a` on 5 GHz;
- **信道** — `自动` (system selection, sent to the backend as `channel=0`) or a manual non-restricted, non-DFS channel;
- **通信宽度** — `20 MHz`, `40 MHz`, `80 MHz`, `160 MHz`, filtered by the selected wireless mode and channel capability (legacy mode is 20 MHz only);
- **启停** — disable/enable the Radio.

The frontend sends the explicit `mode` + `width` API fields instead of a raw `htmode`. Driver capabilities are returned by the backend as `capabilities.modes`; the page uses them instead of a hard-coded list. TX power and region remain read-only driver information; DFS manual selection, randomized BSSID, channel scanning, guest/IoT network orchestration and 6 GHz/EHT are not yet exposed.

The page validates SSID byte length/control characters and password range/ASCII before submitting, shows server/conflict errors inside the current dialog, uses explicit modal-scoped styles (desktop two-column grid, mobile stacked full-width controls), and shows a single server-time confirmation banner after applying configuration. Confirmation or rollback is recorded and the task clears.

Version `0.1.0-r9` contains the mode/width/auto-channel UI and was verified on the FiberHome ARM lab unit in the existing LuCI session. The earlier standalone Admin One UI (`wifi-manager-ui`) is discontinued and preserved on branch `archive/admin-one-ui-r29` of `cookie-packages`.
