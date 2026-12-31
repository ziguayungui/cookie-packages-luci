# luci-app-network-manager

Standalone LuCI application for the independent `network.manager` backend. It does not depend on or write through `wifi.manager`.

## Package

- `luci-app-network-manager` 0.1.0-r18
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


## 高级网络界面重构（0.1.0-r18，2027-01-01）

用户反馈 Wi‑Fi 与常用版已经足够简洁，但高级功能仍偏复杂、难理解。本轮参考消费级与专业网络产品（eero、Google Home / Nest Wifi、华硕、Firewalla、UniFi、GL.iNet、LuCI、TP-Link Omada、Synology SRM）以及通用可用性规则（按任务命名、场景预设、渐进披露、默认值可见、影响说明、撤销优先），只重构前端信息架构与文案；后端 network-manager r29、RPC 契约与事务/回滚/冲突机制不变。

- **六个用途导航卡**替代下划线标签：家庭网络（地址分配与固定 IP）/ 上网设置（宽带连接与线路优先级）/ IPv6 / 网口与网桥 / 安全与转发 / DNS。每个分区先给一句说明、状态卡与常用操作，术语和原始字段收进“技术细节”折叠。
- **本地网络**：主网络改为大号地址 + 人类可读的地址范围/租期/DNS/Wi‑Fi 名称；固定地址表去掉 UCI section、名称统一为“固定地址”；租约表折叠；主网络与额外网段弹窗支持“输入路由器地址后自动建议地址池”，地址池/租期/DHCP/DNS/安全区域收进“更多选项”。
- **WAN**：每条线路一张状态卡（上网方式、当前 IP、网关、DNS、PPPoE 账号与密码状态）；只读的 wan6 只在注释和 IPv6 页出现；`metric` 不再直露，改为“多线路优先级”预设（自动 / 主线路 10 / 备用线路 20 / 自定义），数值留在技术细节。
- **网口与网桥**：物理端口改为端口卡（链路、速率与全双工、用途、归属）；端口角色弹窗改成三张后果清晰的选择卡；网桥表改为“包含的网口 / 其他接入 / 供哪些网络使用”；VLAN 子接口收进“专业人员”折叠。
- **安全与转发**：按使用频率重排为端口转发 → 外网完全访问（DMZ）→ 安全区域；规则用“外网 TCP 3389 → 192.168.105.172:3389”表达；DMZ 改为独立弹窗并从设备列表选设备；安全区域改为卡片摘要（设备访问路由器允许/不允许、共享上网、是否可上网），编辑弹窗提供“家庭/可信网络、访客/IoT（推荐）、自定义”模板，并把 ACCEPT/REJECT/DROP 显示为允许（放行）/拒绝（返回错误）/丢弃（不回应）。
- **DNS**：三张单选卡（自动 / 自定义 / 加密 DNS）替代下拉框，选中后才显示字段；DoH 用 Cloudflare / Google / Quad9 / 自定义服务商预设，原始 URL 与引导 DNS 只在自定义时出现。
- **IPv6**：上游与家庭两张状态卡 + 一个总开关；前缀长度、自动分配地址（SLAAC）、DHCPv6 收进“高级选项”。
- **弹窗统一**：一句目的 + 一句“影响”替代长警告；端口转发提供 SSH 22 / RDP 3389 / HTTP 80 / HTTPS 443 常用服务快速填充；端口转发、DMZ、固定地址均可从在线设备或固定地址列表选择目标并自动填入 IP/MAC；主按钮统一为“保存并确认”。
- **交互修复**：LuCI 全局按钮高度会压扁多行导航与操作按钮，r18 对 `.nm-adv-nav-item` 与 `.nm-home-action` 显式 `height:auto`；确认后新增 `pollAfterConfirm` 轮询等待后端清理完成再刷新；任务横幅名称改为中文（自动/自定义/加密 DNS、固定地址、安全区域等）并修正空格。
- **真机验证**（192.168.105.1，OpenWrt 25.12 / PonWrt，UI r18 + 后端 r29）：Playwright 1440×1000、1280×900、1024×900、390×844 下六个分区均无横向溢出、无 pageerror，导航卡与常用操作按钮高度 65px 不再裁切；可见文本不含 ACCEPT/REJECT/DROP/MASQ/mtu_fix/metric/ip6assign/cfg0 等原词（均收在技术细节）。真实保存流程：固定地址添加→确认→删除→确认、端口转发（RDP 预设 + 设备选择）添加→确认→删除→确认、DNS 自定义 1.1.1.1→确认→自动→确认全部成功；测试后 network/dhcp/firewall 哈希恢复 `ac9c8614…` / `7366aebb…` / `ea5216f7…`，revision `613eff…`，task null，无残留 nmhost。
- **截图**：workspace `.screenshots/` 下 `nm-adv2-home.png`、`nm-adv2-local.png`、`nm-adv2-wan.png`、`nm-adv2-ipv6.png`、`nm-adv2-ports.png`、`nm-adv2-security.png`、`nm-adv2-dns.png`、`nm-adv2-dialog-zone.png`、`nm-adv2-dialog-redirect.png`、`nm-adv2-dns-doh.png`、`nm-adv2-mobile-local.png`、`nm-adv2-pending.png`。
- **未覆盖**：仅改前端。本轮真机保存了固定地址、端口转发、DNS；主网络/额外网段/网桥/VLAN/端口角色/安全区域/DoH/IPv6 的写路径沿用 r17/r29 完全相同的 RPC 与参数，未逐一重新保存（区域模板、DNS 服务商预设与各字段映射已在浏览器中验证）。后端能力边界不变：无 mwan3、无逐条防火墙规则、无 UPnP、无 IPv6 端口转发、VLAN 为 802.1Q 子接口而非 bridge-vlan filtering。
