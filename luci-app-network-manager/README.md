# luci-app-network-manager

Standalone LuCI application for the independent `network.manager` backend. It does not depend on or write through `wifi.manager`.

## Package

- `luci-app-network-manager` 0.1.0-r17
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


## v2 layout and interface management (0.1.0-r7)

- Rebuilt page into a responsive tabbed layout: **本地网络 / WAN 上网 / IPv6 / 网桥与端口**, with quick **编辑主网络** in the header and summary tiles for networks/WAN/ports/bridges/reservations. The old long stacked layout is removed.
- 本地网络 tab: network cards (including additional static local networks), edit/delete buttons for extra networks, add local network; DHCP reservations and leases remain.
- 网桥与端口 tab: bridge table (configured ports, runtime members, STP, used_by) with add/edit/delete dialogs; port table.
- 新增本地网络 dialog: name, bridge device, IPv4 CIDR, DHCP pool/lease, DHCPv4 toggle, DHCP DNS, firewall zone. 新建/编辑网桥 dialog: name, port checkbox grid, STP. Error responses stay in the dialog; success enters the shared pending banner.
- IPv6 tab: WAN6 read-only status (protocol, device, IPv6 addresses) + LAN IPv6 controls (enable, prefix length, RA, DHCPv6) with save; disabled switch disables dependent inputs. Uses `update_lan_ipv6`.
- Additional ACL write methods: save_bridge, delete_bridge, save_local_network, delete_local_network, update_lan_ipv6.
- UI check on target: tabs/dialogs visible, bridge checkbox grid has 7 entries, no page errors. Build/test status: backend offline 87 tests, UI node check passes.


## v2 completion (0.1.0-r13)

- Six tabs: **本地网络 / WAN 上网 / IPv6 / 网桥与端口 / 防火墙 / DNS**; responsive tab bar, summary stats, quick edit CTA.
- 本地网络: edit main network; extra static local networks (bridge or 802.1Q VLAN device), add/edit/delete; DHCP reservations and leases.
- WAN 上网: WAN table now shows metric; per-WAN “路由优先级” dialog (`save_wan_metric`), plus existing DHCP/static/PPPoE editor.
- IPv6: WAN6 read-only status + LAN IPv6/prefix/RA/DHCPv6 controls.
- 网桥与端口: bridge edit/add/delete; physical ports table with role badge, “设置角色” dialog (LAN/WAN/未分配), and VLAN sub-interface table with add/edit/delete dialogs; the VLAN dialog warns that it is 802.1Q sub-interface, not bridge VLAN filtering.
- 防火墙: zones table (policies, NAT, WAN access) with add/edit/delete; port forwarding table with add/edit/delete; DMZ enable/IP form. Built-in lan/wan cannot be deleted; errors stay in dialog/pending state.
- DNS: current DNS mode/server/DoH status; mode selector auto/custom/DoH; custom IPv4 servers; DoH URL/bootstrap with Cloudflare/Google/Quad9 fill buttons; `https-dns-proxy` availability warning.
- Global conflict banner when `overview.conflict` is set, with a “已了解” clear action; task banner scope labels cover wan_priority, firewall_zone, port_forward, dmz, dns, port_role, vlan, ipv6, local_network, bridge, reservation.
- UI regression on target (r13): all six tabs render expected panels; WAN priority, VLAN, port-role and DNS dialogs show expected fields; no pageerror.
- Install prerequisite: DoH needs `https-dns-proxy` (installed on test target from feed; target has 249 packages). `apk add https-dns-proxy` before using DoH on a fresh target. DoH service is disabled by default/after tests.


## 家用常用版首屏（0.1.0-r16，2026-12-28）

按产品化反馈，把“专业配置全部铺在第一层”的页面改成 **常用版默认首屏 + 高级网络入口**：

- 默认进入页为“家庭网络”，没有旧的 6 个专业标签页、没有网桥/端口/WAN 数量等统计卡，也不再直接出现 ACCEPT/REJECT/DROP、MASQ、MTU fix、metric、ip6assign、Bootstrap 等词。
- 首屏只保留：互联网连接状态与“修改上网设置”；家庭网络地址、DHCP 设备地址范围、Wi‑Fi 名称、地址预留数量和“修改家庭网络 / 添加地址预留”；当前已连接设备（来自 DHCP 租约，最多 6 条）；Wi‑Fi 摘要及跳转到独立 `wifi-manager` 的“打开 Wi‑Fi 设置”；常用操作（端口转发 / DMZ、IPv6）以及底部“高级网络”说明卡。
- 页头和页底都有进入高级网络的入口；高级网络页头为“高级网络”，有“← 返回常用版”按钮，保留原来的六个专业标签：本地网络 / WAN 上网 / IPv6 / 网桥与端口 / 防火墙 / DNS，并加了一条“这些设置会影响网络连通性”的说明。
- 高级页不再展示旧统计卡；两套视图共用 pending 确认、回滚、外部修改冲突与运行时警告提示。刷新不改变当前模式；在高级页切换标签后返回常用版即可回到首屏。
- 交互回归（真机）：默认页 tabs=0、stats=0；桌面和 390px 宽视口均无横向溢出；从常用版打开“修改家庭网络”“修改上网设置”弹窗正常；从常用版添加地址预留→pending 确认→在高级网络删除→确认→返回常用版，全程无 pageerror；六标签高级页仍可进入，返回后首页正常。截图存于 workspace `.screenshots/nm-home*.png`。


## 布局修复（0.1.0-r17，2026-12-30）

- 问题：`.nm-page` 只写了 `max-width:1180px;margin:0 auto`，而 LuCI 的 `#maincontent → .container → #view` 是 flex 列容器，块宽度被内容收缩；常用版卡片较少时整页缩成中间约 590px 的一块，两侧大片留白。
- 修复：`.nm-page{width:100%;max-width:1320px;margin:0 auto;min-width:0}` 撑满内容区；页头 `.nm-head` 改为与页面一致的卡片样式（白底、圆角、内边距，标题 22px 并清除旧 h2 背景/内边距）；卡片底部操作按钮用 `margin-top:auto` 对齐。
- 真机测量（r17，1440×1100）：`.nm-page` 1192px（x=228，与内容区一致），三张卡片各 387px 一行排开，`documentElement.scrollWidth == clientWidth`；1280 宽 1032px/三列 333px；1024 宽 776px/两列 380px 后换行；390 宽 358px/单列，无横向溢出。高级网络页同为 1192px，六标签正常。
- 截图：`.screenshots/nm-layout-desktop.png`、`nm-layout-tablet.png`、`nm-layout-mobile.png`、`nm-layout-advanced.png`。
