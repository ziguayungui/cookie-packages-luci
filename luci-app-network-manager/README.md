# luci-app-network-manager

Standalone LuCI application for the independent `network.manager` backend. It does not depend on or write through `wifi.manager`.

## Package

- `luci-app-network-manager` 0.1.0-r4
- Depends: `luci-base` + `network-manager` (from `cookie-packages`)
- Uses the same LuCI session/appearance but has its own menu entry: **Network → Network Manager**

## Page (first slice)

- Overview cards: 主网络 (`lan`), 3 WAN interfaces, physical ports; shows current bridge members and SSIDs bound to the main network.
- WAN table: protocol, device, up state, IPv4 addresses, gateway, DNS, and **编辑** on editable IPv4 WANs (`wan`/`wan2`); `wan6` (dhcpv6) is read-only.
- **修改 WAN 配置** dialog: DHCP / static IPv4 (CIDR, gateway, DNS) / PPPoE (username + password); password is write-only; same pending confirmation/rollback banner.
- Read-only port table: link/carrier, speed, owner network and bridge.
- **修改主网络** dialog:
  - IPv4 CIDR (router address), DHCP start/end address, DHCP lease;
  - warning that LAN address changes keep the old address as a temporary management alias until confirmation/timeout;
  - server errors are shown in-dialog (`invalid_ipaddr`, `invalid_subnet`, `subnet_conflict`, `dhcp_range_conflict`, etc.);
  - apply success shows a persistent server-time countdown banner with **确认保留** / **立即回滚**;
  - timeout replaces the banner with a notice that the old configuration was restored;
  - confirming an IP change shows a notice and redirects to the new LAN address (the origin and LuCI cookie change, so re-login is required); confirming a DHCP-only change refreshes in place.
- Modal and banner styling is namespaced `nm-*` and independent of the Wi-Fi page.

## API ACL

Read: `network.manager.status`, `network.manager.overview`  
Write: `network.manager.update_lan`, `network.manager.update_wan`, `network.manager.confirm`, `network.manager.rollback`

## Verification

- Read page and edit dialog opened in the existing LuCI session on the target; no page error except the standard missing favicon/login 403 resource.
- UI r2 verification (2026-12-21): DHCP pool/lease change applied and pending banner counted down; confirmed; banner disappeared and API saw task null with new lease values; a second change was rolled back through the UI. Rollback notice appears after the helper's reload finishes (allow ~1–2 s).
- LAN IP change trial/confirm was validated through the backend API and SSH on both addresses; the UI redirect path uses the same `needs_final/new_host` response fields.
- Screenshots from the target are stored in the project workspace as `nm-ui-overview.png`, `nm-ui-edit-final.png`, `nm-ui-pending.png`, `nm-ui-confirmed.png`.

Known limitations mirror the backend: only main LAN static IPv4 + DHCP pool/lease is editable in this slice; WAN/VLAN/guest-IoT/firewall remain read-only or future work; external edits during a pending window are not revalidated by the worker.


## WAN addition (0.1.0-r3)

WAN table offers **编辑** on `wan`/`wan2`; `wan6` stays read-only. The dialog switches between DHCP, static IPv4 and PPPoE fields and uses the same persistent countdown banner. PPPoE passwords are write-only; stored password is shown only as `has_password`, blank password keeps the existing one. WAN confirm removes pending state after finalization and refreshes in place without redirect. Verified through real UI static apply → pending banner (`WAN wan ...`) → confirm. API/UCI matched; unconfirmed PPPoE auto-rolled back. Original config restored and device rebooted.


## DHCP additions (0.1.0-r4)

- 主网络弹窗新增 “DHCPv4 服务器” 开关和 “DHCP 下发的 DNS” 输入；现有池/租期/地址/网关地址字段保留。
- 新页面区域 “DHCP 地址预留”：列表 + 添加/编辑/删除（名称可选、MAC 可多个、IPv4 固定）。删除走确认弹窗。
- 新只读区域 “当前 DHCP 租约”：来自 dnsmasq 租约文件的主机名/IP/MAC/到期时间。
- Pending banner maps `kind=reservation` to `地址预留 <IP> 新配置已生效`，确认/立即回滚共用同一事务。
- 真机 UI 验证（2026-12-22）：DHCP 开关/DNS 字段与 reservation add/edit/delete confirm 均通过；API/UCI 与页面回读一致；仅真实客户端取得预留 IP 未实测。
