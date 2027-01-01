# OpenWrt LuCI Packages

Reusable LuCI integration packages. `luci-app-wifi-manager` is the Wi-Fi management frontend; `luci-app-network-manager` is an independent network management frontend. `luci-app-client-manager` adds a device-centric view and reuses Network Manager for DHCP reservations.

## Packages

| Package | Purpose |
| --- | --- |
| `luci-app-wifi-manager` | Network → Wi-Fi Manager: Radio settings and Wi-Fi interface CRUD inside LuCI, with confirmation and rollback |
| `luci-app-network-manager` | Network → Network Manager: network overview and main LAN/DHCP editing, with a durable confirm/rollback banner |
| `luci-app-client-manager` | Network → 设备管理: LAN devices, DHCP, adapter vendor, model hints, local labels, fixed IPv4 addresses, persistent appearance history, new-device acknowledgement and live throughput ranking |

Wi-Fi Manager dependency: `luci-base` + `wifi-manager` from `cookie-packages`. It does not depend on the discontinued standalone `wifi-manager-ui`.

## Radio parameters (matches the requested GL.iNet-style model)

The Radio dialog now exposes:

- **工作频率** — read-only 2.4 GHz / 5 GHz band of the Radio;
- **无线模式** — capabilities-driven choices: `11g/n/ax`, `11g/n`, `11g` on 2.4 GHz; `11a/n/ac/ax`, `11a/n/ac`, `11a/n`, `11a` on 5 GHz;
- **信道** — `自动` (system selection, sent to the backend as `channel=0`) or a manual non-restricted channel; DFS channels are labelled `· DFS` and show an inline warning;
- **通信宽度** — `20 MHz`, `40 MHz`, `80 MHz`, `160 MHz`, filtered by the selected wireless mode and channel capability (legacy mode is 20 MHz only);
- **发射功率** — driver-supported dBm values from `txpowerlist` (highest marked 最大), checked against actual `iwinfo` power after apply;
- **国家/地区** — country code + name from `iwinfo countrylist`; changes are post-verified; explicit country affects DFS and available power;
- **启停** — disable/enable the Radio.
- **扫描信道** button on each Radio card — scans neighbors, shows candidate channels ranked by weighted overlap/signal score, nearby APs, and a recommended channel that can be adopted into the edit form.
- **Each Radio card shows `SSID / 接口数量 N / 16`**. The new-interface dialog shows each Radio as `current/limit`; a full Radio (`16/16（已满）`) is disabled for new/moved interfaces, defaults to a Radio with room, and the “新建 Wi-Fi 接口” button is disabled when both Radios are full. Limit comes from `capabilities.max_ap_interfaces` (wiphy query, fallback16) and includes disabled interfaces.

DFS warning text appears when a DFS channel or 160 MHz width is selected. The default `00 · 驱动默认（世界）` option is only shown when no country is explicitly configured; it cannot be set back from an explicit country in the UI.

The frontend sends the explicit `mode` + `width` API fields instead of a raw `htmode`. Driver capabilities are returned by the backend as `capabilities.modes`, `txpowers`, `countries` and `country_names`; the page uses them instead of hard-coded lists. Randomized BSSID, automatic background channel optimization, guest/IoT network orchestration and 6 GHz/EHT remain unexposed.

The page validates SSID byte length/control characters and password range/ASCII before submitting, shows server/conflict errors inside the current dialog, uses explicit modal-scoped styles (desktop two-column grid, mobile stacked full-width controls), and shows a single server-time confirmation banner after applying configuration. Confirmation or rollback is recorded and the task clears.

Version `0.1.0-r13` adds the per-Radio 16-interface indicator/enforcement UI. The mode/width/auto-channel, TX power, country, DFS warning and scan/recommendation UI from `0.1.0-r12` were verified on the FiberHome ARM lab unit in the existing LuCI session (pre-reboot test state; final world-default after reboot). The earlier standalone Admin One UI (`wifi-manager-ui`) is discontinued and preserved on branch `archive/admin-one-ui-r29` of `cookie-packages`.


## Network Manager (separate module)

`luci-app-network-manager` is a separate LuCI application and depends only on `luci-base` + `network-manager` from `cookie-packages`. It does not depend on `luci-app-wifi-manager` or `wifi-manager`.

Version `0.1.0-r2` of the current slice adds:

- Network overview: main LAN card, 3 WAN rows, physical ports, bridge members and SSIDs bound to the main network;
- **修改主网络** dialog: LAN IPv4 CIDR, DHCP start/end, lease;
- server-time pending banner with **确认保留** / **立即回滚**;
- self-redirect to the new LAN address after confirming an IP change (requires re-login).

It intentionally contains no Wi-Fi configuration logic. The backend README documents the durable transaction, device verification and known limits (only main LAN static IPv4 + DHCP in this slice).
