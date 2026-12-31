'use strict';

'require view';
'require rpc';
'require ui';
'require dom';

const callOverview = rpc.declare({ object: 'network.manager', method: 'overview' });
const callUpdateLan = rpc.declare({
	object: 'network.manager', method: 'update_lan',
	params: ['base_revision', 'ipaddr', 'dhcp_start', 'dhcp_end', 'leasetime', 'dhcp_enabled', 'dns', 'dns_changed']
});
const callUpdateWan = rpc.declare({
	object: 'network.manager', method: 'update_wan',
	params: ['name', 'base_revision', 'proto', 'ipaddr', 'gateway', 'dns', 'username', 'password']
});
const callSaveReservation = rpc.declare({
	object: 'network.manager', method: 'save_reservation',
	params: ['section', 'base_revision', 'name', 'mac', 'ip']
});
const callDeleteReservation = rpc.declare({
	object: 'network.manager', method: 'delete_reservation',
	params: ['section', 'base_revision']
});
const callUpdateIpv6 = rpc.declare({
	object: 'network.manager', method: 'update_lan_ipv6',
	params: ['base_revision', 'enabled', 'prefix_len', 'ra', 'dhcpv6']
});
const callSavePortRole = rpc.declare({
	object: 'network.manager', method: 'save_port_role', params: ['port', 'base_revision', 'role']
});
const callSaveVlan = rpc.declare({
	object: 'network.manager', method: 'save_vlan', params: ['section', 'base_revision', 'name', 'ifname', 'vid']
});
const callDeleteVlan = rpc.declare({
	object: 'network.manager', method: 'delete_vlan', params: ['section', 'base_revision']
});
const callSaveDns = rpc.declare({
	object: 'network.manager', method: 'save_dns',
	params: ['base_revision', 'mode', 'servers', 'doh_url', 'doh_bootstrap']
});
const callClearConflict = rpc.declare({
	object: 'network.manager', method: 'clear_conflict', params: []
});
const callSaveWanMetric = rpc.declare({
	object: 'network.manager', method: 'save_wan_metric',
	params: ['name', 'base_revision', 'metric']
});
const callSaveFirewallZone = rpc.declare({
	object: 'network.manager', method: 'save_firewall_zone',
	params: ['section', 'base_revision', 'name', 'networks', 'input', 'output', 'forward', 'masq', 'mtu_fix', 'allow_wan']
});
const callDeleteFirewallZone = rpc.declare({
	object: 'network.manager', method: 'delete_firewall_zone',
	params: ['section', 'base_revision']
});
const callSaveRedirect = rpc.declare({
	object: 'network.manager', method: 'save_redirect',
	params: ['section', 'base_revision', 'name', 'proto', 'ext_port', 'dest_ip', 'dest_port', 'enabled']
});
const callDeleteRedirect = rpc.declare({
	object: 'network.manager', method: 'delete_redirect',
	params: ['section', 'base_revision']
});
const callSaveDmz = rpc.declare({
	object: 'network.manager', method: 'save_dmz',
	params: ['base_revision', 'enabled', 'dest_ip']
});
const callSaveBridge = rpc.declare({
	object: 'network.manager', method: 'save_bridge',
	params: ['section', 'base_revision', 'name', 'ports', 'stp']
});
const callDeleteBridge = rpc.declare({
	object: 'network.manager', method: 'delete_bridge',
	params: ['section', 'base_revision']
});
const callSaveLocalNetwork = rpc.declare({
	object: 'network.manager', method: 'save_local_network',
	params: ['section', 'base_revision', 'name', 'device', 'ipaddr', 'dhcp_start', 'dhcp_end', 'leasetime', 'dhcp_enabled', 'dns', 'dns_changed', 'zone']
});
const callDeleteLocalNetwork = rpc.declare({
	object: 'network.manager', method: 'delete_local_network',
	params: ['section', 'base_revision']
});
const callConfirm = rpc.declare({
	object: 'network.manager', method: 'confirm', params: ['task']
});
const callRollback = rpc.declare({
	object: 'network.manager', method: 'rollback', params: ['task']
});

const STYLE = [
	'.nm-page .nm-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;background:var(--background-color-high,#fff);border:1px solid rgba(127,127,127,.18);border-radius:12px;padding:16px 20px;flex-wrap:wrap}',
	'.nm-page .nm-head h2{margin:0;padding:0;background:none;border-radius:0;font-size:22px;line-height:1.3}',
	'.nm-page .nm-hero{border:1px solid rgba(127,127,127,.20);border-radius:12px;padding:18px 20px;background:linear-gradient(135deg,rgba(59,130,246,.08),rgba(59,130,246,.015));margin-bottom:14px}',
	'.nm-page .nm-panel{border:1px solid rgba(127,127,127,.22);border-radius:10px;padding:16px 18px;background:var(--background-color-high,#fff);margin-bottom:18px}',
	'.nm-page .nm-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap}',
	'.nm-page .nm-panel-head h3{margin:0 0 3px}',
	'.nm-page .nm-port-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:6px 12px;padding-top:6px}',
	'.nm-page .nm-port-grid label{display:flex;align-items:center;gap:7px;margin:0;font-weight:500;cursor:pointer}',
	'.nm-page .nm-port-grid label.disabled{opacity:.5;cursor:not-allowed}',
	'.nm-page .nm-port-grid input{width:16px;height:16px;min-height:0;margin:0;padding:0;flex:none;accent-color:#2563eb}',
	'.nm-page .nm-quick-actions{display:flex;gap:8px;flex-wrap:wrap}',
	'.nm-page .nm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:18px}',
	'.nm-page .nm-card{border:1px solid rgba(127,127,127,.25);border-radius:8px;padding:16px;background:var(--background-color-high,#fff)}',
	'.nm-page .nm-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}',
	'.nm-page .nm-title{font-size:18px;font-weight:700}',
	'.nm-page .nm-muted{opacity:.7;font-size:13px}',
	'.nm-page .nm-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:600}',
	'.nm-page .nm-badge.ok{background:#d1fae5;color:#065f46}',
	'.nm-page .nm-badge.off{background:#e5e7eb;color:#374151}',
	'.nm-page .nm-badge.err{background:#fee2e2;color:#991b1b}',
	'.nm-page .nm-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}',
	'.nm-page .nm-kv{background:rgba(127,127,127,.08);border-radius:6px;padding:8px 10px}',
	'.nm-page .nm-kv .k{font-size:12px;opacity:.62}',
	'.nm-page .nm-kv .v{font-weight:600;margin-top:2px;word-break:break-word}',
	'.nm-page{width:100%;max-width:1320px;margin:0 auto;min-width:0}',
	'.nm-page .nm-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}',
	'.nm-page .nm-stat{border:1px solid rgba(127,127,127,.22);border-radius:8px;padding:12px 14px}',
	'.nm-page .nm-stat b{font-size:22px;display:block}',
	'.nm-page .nm-task{border:1px solid #f59e0b;background:rgba(245,158,11,.13);border-radius:10px;padding:16px;margin-bottom:18px;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}',
	'.nm-page .nm-task-title{font-weight:700;font-size:15px}',
	'.nm-page .nm-task-desc{font-size:13px;line-height:1.55;margin-top:3px}',
	'.nm-page .nm-countdown{font-variant-numeric:tabular-nums;font-weight:700;font-size:16px}',
	'.nm-page .nm-actions{display:flex;gap:6px;flex-wrap:wrap}',
	'.nm-page .nm-table-wrap{overflow-x:auto}',
	'.nm-page table.nm-table{width:100%;border-collapse:collapse}',
	'.nm-page table.nm-table th,.nm-page table.nm-table td{padding:9px 10px;text-align:left;border-bottom:1px solid rgba(127,127,127,.2);vertical-align:middle}',
	'.nm-page table.nm-table th{font-size:12px;opacity:.7;text-transform:uppercase}',
	'.nm-page .nm-sub{font-size:12px;opacity:.6;margin-top:2px}',
	'.nm-page .nm-note{font-size:12px;opacity:.68;margin-top:10px}',
	'.nm-page .nm-home-status{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border:1px solid rgba(127,127,127,.22);border-radius:12px;padding:18px 20px;margin-bottom:18px;background:var(--background-color-high,#fff)}',
	'.nm-page .nm-home-status.ok{border-color:#86efac;background:linear-gradient(135deg,rgba(16,185,129,.12),rgba(16,185,129,.03))}',
	'.nm-page .nm-home-status.err{border-color:#fca5a5;background:linear-gradient(135deg,rgba(239,68,68,.11),rgba(239,68,68,.03))}',
	'.nm-page .nm-home-status-icon{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;flex:none;background:#d1fae5;color:#065f46}',
	'.nm-page .nm-home-status.err .nm-home-status-icon{background:#fee2e2;color:#991b1b}',
	'.nm-page .nm-home-status-text{flex:1;min-width:200px}',
	'.nm-page .nm-home-status-title{font-size:20px;font-weight:700;line-height:1.3}',
	'.nm-page .nm-home-status-desc{font-size:13px;opacity:.72;margin-top:3px}',
	'.nm-page .nm-home-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:18px}',
	'.nm-page .nm-home-card{border:1px solid rgba(127,127,127,.22);border-radius:12px;padding:18px;background:var(--background-color-high,#fff);display:flex;flex-direction:column;gap:10px}',
	'.nm-page .nm-home-card>.nm-actions{margin-top:auto}',
	'.nm-page .nm-home-card-title{font-size:17px;font-weight:700}',
	'.nm-page .nm-home-big{font-size:26px;font-weight:700;letter-spacing:.2px;word-break:break-all}',
	'.nm-page .nm-home-info{display:grid;gap:7px;font-size:13px;padding:8px 0}',
	'.nm-page .nm-home-info>div{display:flex;flex-direction:column;gap:1px}',
	'.nm-page .nm-home-info span{opacity:.62}',
	'.nm-page .nm-home-info strong{font-size:14px;line-height:1.4;word-break:break-word}',
	'.nm-page .nm-home-devices{list-style:none;margin:0;padding:0;display:grid;gap:6px}',
	'.nm-page .nm-home-devices li{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:6px 0;border-bottom:1px solid rgba(127,127,127,.16)}',
	'.nm-page .nm-home-wifi-list{display:flex;flex-wrap:wrap;gap:6px}',
	'.nm-page .nm-home-pill{font-size:12px;padding:3px 8px;border-radius:999px;background:rgba(59,130,246,.1);color:#1d4ed8;font-weight:600}',
	'.nm-page .nm-home-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}',
	'.nm-page .nm-home-action{appearance:none;border:1px solid rgba(127,127,127,.22);border-radius:8px;background:rgba(127,127,127,.04);color:inherit;text-align:left;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:3px;font:inherit;height:auto;min-height:0;line-height:1.4;white-space:normal}',
	'.nm-page .nm-home-action:hover{border-color:#3b82f6;background:rgba(59,130,246,.06)}',
	'.nm-page .nm-home-action strong{font-size:14px}',
	'.nm-page .nm-home-action span{font-size:12px;opacity:.68}',
	'.nm-page .nm-home-action:disabled{opacity:.5;cursor:not-allowed}',
	'.nm-page .nm-home-advanced{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;border:1px dashed rgba(127,127,127,.35);border-radius:12px;padding:16px 18px;margin:18px 0;background:rgba(127,127,127,.035)}',
	'.nm-page .nm-home-advanced-title{font-size:17px;font-weight:700;margin-bottom:3px}',
	'.nm-modal{font-size:14px;line-height:1.5}',
	'.nm-modal .nm-modal-intro{margin:0 0 18px;padding:11px 13px;border-radius:8px;background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.18);font-size:13px;line-height:1.55}',
	'.nm-modal .nm-field{display:grid;grid-template-columns:150px minmax(0,1fr);gap:6px 20px;align-items:start;margin:0 0 15px}',
	'.nm-modal .nm-field-label{font-weight:600;padding-top:9px;line-height:1.35}',
	'.nm-modal .nm-field-control{min-width:0}',
	'.nm-modal input[type=text],.nm-modal input[type=password],.nm-modal select{width:100%;box-sizing:border-box;min-height:38px;margin:0;padding:8px 10px;border:1px solid rgba(100,116,139,.38);border-radius:6px;background:var(--background-color-high,#fff);color:inherit;font:inherit;line-height:1.4;box-shadow:none}',
	'.nm-modal input[type=text]:focus,.nm-modal input[type=password]:focus,.nm-modal select:focus{outline:2px solid rgba(59,130,246,.22);border-color:#3b82f6}',
	'.nm-modal .nm-field-help{margin-top:5px;font-size:12px;line-height:1.45;opacity:.68}',
	'.nm-modal .nm-check{display:inline-flex;align-items:center;gap:8px;margin:0;padding-top:7px;font-weight:500;color:inherit;cursor:pointer}',
	'.nm-modal .nm-check input[type=checkbox]{width:16px;height:16px;min-height:0;margin:0;padding:0;flex:none;accent-color:#2563eb}',
	'.nm-modal .nm-info-strip{margin:2px 0 0;padding:9px 11px;border-radius:6px;background:rgba(127,127,127,.08);font-size:12px;line-height:1.5;opacity:.82}',
	'.nm-modal .nm-dialog-error{margin:14px 0 0;padding:10px 12px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#991b1b;font-size:13px;line-height:1.5}',
	'.nm-modal .nm-warning{margin:0 0 15px;padding:10px 12px;border:1px solid #fcd34d;border-radius:6px;background:#fffbeb;color:#92400e;font-size:13px;line-height:1.5}',
	'.nm-modal .nm-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid rgba(100,116,139,.18)}',
	'@media(max-width:720px){.nm-page .nm-summary{grid-template-columns:1fr}.nm-modal .nm-field{grid-template-columns:1fr;gap:5px}.nm-modal .nm-field-label{padding-top:0}.nm-modal .nm-modal-actions{flex-direction:column-reverse}.nm-modal .nm-modal-actions .btn{width:100%;min-height:38px}}',
	'.nm-page .nm-adv-nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:14px 0 18px}',
	'.nm-page .nm-adv-nav-item{appearance:none;text-align:left;border:1px solid rgba(127,127,127,.24);border-radius:10px;background:var(--background-color-high,#fff);color:inherit;padding:12px 14px;cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:3px;min-width:0;height:auto;min-height:0;line-height:1.4;white-space:normal}',
	'.nm-page .nm-adv-nav-item:hover{border-color:#93c5fd;background:rgba(59,130,246,.04)}',
	'.nm-page .nm-adv-nav-item.active{border-color:#2563eb;box-shadow:inset 0 0 0 1px #2563eb;background:rgba(59,130,246,.07)}',
	'.nm-page .nm-adv-nav-name{font-weight:700;font-size:14px}',
	'.nm-page .nm-adv-nav-desc{font-size:12px;opacity:.64;line-height:1.4}',
	'.nm-page .nm-tab-intro{margin:0 0 16px;padding:13px 16px;border-radius:10px;background:rgba(59,130,246,.06);border:1px solid rgba(59,130,246,.16)}',
	'.nm-page .nm-tab-intro h3{margin:0 0 3px;padding:0;font-size:16px}',
	'.nm-page .nm-tab-intro p{margin:0;font-size:13px;line-height:1.6;opacity:.82}',
	'.nm-page .nm-details{margin:10px 0 0;border-top:1px dashed rgba(127,127,127,.3);padding-top:10px}',
	'.nm-page .nm-details>summary{cursor:pointer;font-size:13px;font-weight:600;opacity:.78;list-style:none}',
	'.nm-page .nm-details>summary::-webkit-details-marker{display:none}',
	'.nm-page .nm-details>summary::before{content:"▸ ";opacity:.7}',
	'.nm-page .nm-details[open]>summary::before{content:"▾ "}',
	'.nm-page .nm-details-body{margin-top:10px;font-size:13px;line-height:1.6}',
	'.nm-page .nm-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px}',
	'.nm-page .nm-detail-grid div{display:flex;gap:8px;flex-wrap:wrap;min-width:0}',
	'.nm-page .nm-detail-grid span{opacity:.6;flex:none}',
	'.nm-page .nm-detail-grid strong{font-weight:600;word-break:break-word}',
	'.nm-page .nm-chip{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600;background:rgba(127,127,127,.12);color:inherit}',
	'.nm-page .nm-chip.good{background:rgba(16,185,129,.15);color:#047857}',
	'.nm-page .nm-chip.warn{background:rgba(245,158,11,.18);color:#92400e}',
	'.nm-page .nm-chip.bad{background:rgba(239,68,68,.14);color:#b91c1c}',
	'.nm-page .nm-chip.blue{background:rgba(59,130,246,.13);color:#1d4ed8}',
	'.nm-page .nm-chip.gray{background:rgba(127,127,127,.13);color:inherit}',
	'.nm-page .nm-panel-lead{font-size:13px;line-height:1.6;opacity:.75;margin:-2px 0 12px}',
	'.nm-page .nm-port-grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:10px}',
	'.nm-page .nm-port-tile{border:1px solid rgba(127,127,127,.22);border-radius:9px;padding:11px 12px;display:flex;flex-direction:column;gap:5px;background:var(--background-color-high,#fff);min-width:0}',
	'.nm-page .nm-port-tile-head{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}',
	'.nm-page .nm-port-tile-name{font-weight:700;font-size:15px}',
	'.nm-page .nm-port-tile-meta{font-size:12px;line-height:1.5;opacity:.78}',
	'.nm-page .nm-port-tile-meta b{font-weight:600;opacity:.95}',
	'.nm-page .nm-port-tile .nm-actions{margin-top:3px}',
	'.nm-page .nm-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#9ca3af;margin-right:5px;vertical-align:1px}',
	'.nm-page .nm-dot.on{background:#10b981}',
	'.nm-page .nm-wan-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}',
	'.nm-page .nm-wan-card{border:1px solid rgba(127,127,127,.22);border-radius:10px;padding:15px 16px;display:flex;flex-direction:column;gap:7px;background:var(--background-color-high,#fff);min-width:0}',
	'.nm-page .nm-wan-card.up{border-color:#86efac}',
	'.nm-page .nm-wan-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}',
	'.nm-page .nm-wan-title{font-size:19px;font-weight:700}',
	'.nm-page .nm-wan-row{display:flex;justify-content:space-between;gap:12px;font-size:13px;line-height:1.55;border-bottom:1px solid rgba(127,127,127,.14);padding-bottom:5px}',
	'.nm-page .nm-wan-row:last-of-type{border-bottom:0}',
	'.nm-page .nm-wan-row span{opacity:.62;flex:none}',
	'.nm-page .nm-wan-row strong{text-align:right;word-break:break-word;font-weight:600}',
	'.nm-page .nm-wan-card .nm-details{margin-top:2px}',
	'.nm-page .nm-priority-list{display:grid;gap:8px}',
	'.nm-page .nm-priority-item{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid rgba(127,127,127,.2);border-radius:8px;padding:10px 12px;flex-wrap:wrap}',
	'.nm-page .nm-priority-main{min-width:0;display:grid;gap:2px}',
	'.nm-page .nm-priority-name{font-weight:700}',
	'.nm-page .nm-priority-desc{font-size:12px;opacity:.7;line-height:1.5}',
	'.nm-page .nm-zone-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px}',
	'.nm-page .nm-zone-card{border:1px solid rgba(127,127,127,.22);border-radius:9px;padding:13px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}',
	'.nm-page .nm-zone-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}',
	'.nm-page .nm-zone-name{font-weight:700;font-size:16px}',
	'.nm-page .nm-zone-lines{display:grid;gap:4px;font-size:13px;line-height:1.55}',
	'.nm-page .nm-zone-lines>div{display:flex;gap:8px}',
	'.nm-page .nm-zone-lines span{opacity:.62;flex:none;min-width:86px}',
	'.nm-page .nm-zone-card .nm-details{margin-top:0}',
	'.nm-page .nm-rule-list{display:grid;gap:8px}',
	'.nm-page .nm-rule-item{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid rgba(127,127,127,.2);border-radius:8px;padding:11px 13px;flex-wrap:wrap}',
	'.nm-page .nm-rule-main{min-width:0;display:grid;gap:3px}',
	'.nm-page .nm-rule-name{font-weight:700;font-size:14px}',
	'.nm-page .nm-rule-addr{font-size:13px;opacity:.78;line-height:1.5;word-break:break-word}',
	'.nm-modal .nm-choice-grid{display:grid;gap:8px}',
	'.nm-modal .nm-choice{display:flex;gap:10px;align-items:flex-start;border:1px solid rgba(127,127,127,.28);border-radius:8px;padding:10px 12px;cursor:pointer;margin:0;font-weight:500}',
	'.nm-modal .nm-choice:hover{border-color:#93c5fd;background:rgba(59,130,246,.04)}',
	'.nm-modal .nm-choice input[type=radio],.nm-modal .nm-choice input[type=checkbox]{width:16px;height:16px;min-height:0;margin:2px 0 0;padding:0;flex:none;accent-color:#2563eb}',
	'.nm-modal .nm-choice strong{display:block;font-size:13px;line-height:1.45}',
	'.nm-modal .nm-choice span{display:block;font-size:12px;opacity:.7;line-height:1.45;margin-top:1px}',
	'.nm-modal .nm-choice.disabled{opacity:.5;cursor:not-allowed}',
	'.nm-modal .nm-quick-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}',
	'.nm-modal .nm-impact{margin:0 0 15px;padding:9px 12px;border-radius:6px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.2);font-size:12px;line-height:1.55;opacity:.88}',
	'.nm-modal .nm-details{margin:6px 0 15px;border-top:1px dashed rgba(127,127,127,.3);padding-top:10px}',
	'.nm-modal .nm-details>summary{cursor:pointer;font-size:12px;font-weight:600;opacity:.75;list-style:none}',
	'.nm-modal .nm-details>summary::-webkit-details-marker{display:none}',
	'.nm-modal .nm-details>summary::before{content:"▸ ";opacity:.7}',
	'.nm-modal .nm-details[open]>summary::before{content:"▾ "}',
	'.nm-modal .nm-details-body{margin-top:8px;font-size:12px;line-height:1.55;opacity:.85}',
	'@media(max-width:1100px){.nm-page .nm-adv-nav{grid-template-columns:repeat(3,minmax(0,1fr))}}',
	'@media(max-width:640px){.nm-page .nm-adv-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.nm-page .nm-detail-grid{grid-template-columns:1fr}.nm-page .nm-zone-lines>div{flex-direction:column;gap:0}.nm-page .nm-zone-lines span{min-width:0}.nm-page .nm-wan-row{flex-direction:column;gap:1px}.nm-page .nm-wan-row strong{text-align:left}}'
].join('\n');

const LEASE_OPTIONS = [
	[ '30m', '30 分钟' ], [ '1h', '1 小时' ], [ '6h', '6 小时' ], [ '12h', '12 小时' ],
	[ '1d', '1 天' ], [ '7d', '7 天' ], [ 'infinite', '永久' ]
];

function optionEl(value, label, selected) {
	return E('option', { value: value, selected: selected ? 'selected' : null }, label);
}

function field(title, input, help) {
	return E('div', { class: 'nm-field' }, [
		E('label', { class: 'nm-field-label' }, title),
		E('div', { class: 'nm-field-control' }, [
			input,
			help ? E('div', { class: 'nm-field-help' }, help) : null
		])
	]);
}

function showDialogError(node, message) {
	node.textContent = message || '操作失败，请检查输入';
	node.style.display = 'block';
}

function hideDialogError(node) {
	node.textContent = '';
	node.style.display = 'none';
}

function detailsEl(summary, children, open) {
	return E('details', { class: 'nm-details', open: open ? 'open' : null }, [
		E('summary', {}, summary),
		E('div', { class: 'nm-details-body' }, children)
	]);
}

function detailGrid(pairs) {
	return E('div', { class: 'nm-detail-grid' }, pairs.filter(p => p && p[1] != null && p[1] !== '').map(p => E('div', {}, [
		E('span', {}, p[0]),
		E('strong', {}, p[1])
	])));
}

function choice(name, value, label, desc, checked, disabled) {
	return E('label', { class: 'nm-choice' + (disabled ? ' disabled' : '') }, [
		E('input', { type: 'radio', name: name, value: value, checked: checked ? 'checked' : null, disabled: disabled ? 'disabled' : null }),
		E('div', {}, [
			E('strong', {}, label),
			desc ? E('span', {}, desc) : null
		])
	]);
}

function protocolName(proto) {
	return {
		dhcp: '自动获取 IP（DHCP）',
		static: '固定 IP（静态地址）',
		pppoe: '宽带拨号（PPPoE）',
		dhcpv6: '自动获取 IPv6',
		none: '未配置'
	}[proto] || (proto ? String(proto) : '—');
}

function speedLabel(speed) {
	if (!speed)
		return '—';
	const m = /^(\d+)([FH]?)$/.exec(String(speed));
	if (!m)
		return String(speed);
	const mbps = parseInt(m[1], 10);
	const rate = mbps >= 1000 ? (mbps / 1000) + ' Gbps' : mbps + ' Mbps';
	return rate + (m[2] === 'F' ? ' · 全双工' : m[2] === 'H' ? ' · 半双工' : '');
}

function linkState(p) {
	return p.carrier ? '已连接' : (p.up ? '未插线' : '未启用');
}

function roleName(role) {
	return { lan: '家庭网络（LAN）', wan: '上网口（WAN）', other: '其他网络', unassigned: '未分配' }[role] || '未分配';
}

function policyText(v) {
	return { ACCEPT: '允许', REJECT: '拒绝', DROP: '丢弃' }[v] || (v || '—');
}

function ipv4ToInt(s) {
	const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s || '');
	if (!m)
		return null;
	const parts = [ m[1], m[2], m[3], m[4] ].map(x => parseInt(x, 10));
	if (parts.some(x => x > 255))
		return null;
	return (((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3]) >>> 0;
}

function intToIpv4(n) {
	n = n >>> 0;
	return [ (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255 ].join('.');
}

function suggestDhcpPool(cidr) {
	const m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec((cidr || '').trim());
	if (!m)
		return null;
	const prefix = parseInt(m[2], 10);
	const ip = ipv4ToInt(m[1]);
	if (ip == null || prefix < 8 || prefix > 29)
		return null;
	const size = Math.pow(2, 32 - prefix);
	const net = (ip & ((0xFFFFFFFF << (32 - prefix)) >>> 0)) >>> 0;
	let offsets = [ 100, 199 ];
	if (prefix >= 25) {
		const usable = size - 2;
		const start = Math.max(2, Math.floor(usable * 0.1));
		offsets = [ start, Math.max(start + 1, Math.min(size - 2, Math.floor(usable * 0.5))) ];
	}
	return { start: intToIpv4(net + offsets[0]), end: intToIpv4(net + offsets[1]) };
}

function collectDevices(data) {
	const map = new Map();
	for (const r of (data.reservations || [])) {
		if (!r.ip)
			continue;
		map.set(r.ip, { ip: r.ip, name: r.name || '', mac: (r.macs || [])[0] || '', reserved: true });
	}
	for (const l of (data.leases || [])) {
		if (!l.ip)
			continue;
		const e = map.get(l.ip);
		if (e) {
			if (!e.mac) e.mac = l.mac || '';
			if (!e.name) e.name = l.hostname || '';
		}
		else
			map.set(l.ip, { ip: l.ip, name: l.hostname || '', mac: l.mac || '', reserved: false });
	}
	return [ ...map.values() ];
}

function leaseText(value) {
	const hit = LEASE_OPTIONS.find(x => x[0] === value);
	return hit ? hit[1] : (value || '—');
}

function hostPort(host) {
	return host || '—';
}

return view.extend({
	load: async function() {
		return await this.fetchData();
	},

	fetchData: async function() {
		try {
			return await callOverview();
		}
		catch (e) {
			return { ok: false, error: e.message || String(e), task: null };
		}
	},

	render: function(data) {
		this.data = data;
		this.notice = '';
		this.error = '';
		this.loading = false;
		this.refreshing = false;
		this.timedOut = false;
		this.activeTab = 'local';
		this.viewMode = 'home';
		this.root = E('div', { class: 'nm-page' }, [
			E('style', { type: 'text/css' }, STYLE),
			E('div', { class: 'nm-body' })
		]);
		this.paint();
		this.timer = window.setInterval(() => this.tick(), 1000);
		return this.root;
	},

	paint: function() {
		dom.content(this.root.querySelector('.nm-body'), this.content());
		if (this.scrollTarget) {
			const target = this.scrollTarget;
			this.scrollTarget = null;
			window.setTimeout(() => {
				const node = this.root && this.root.querySelector('#' + target);
				if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
			}, 60);
		}
	},

	renderGlobalNotices: function(data, task) {
		return [
			this.notice ? E('div', { class: 'alert-message success' }, this.notice) : null,
			this.error ? E('div', { class: 'alert-message error' }, this.error) : null,
			!data.runtime_ok ? E('div', { class: 'alert-message warning' }, [
				E('strong', {}, '暂时无法读取实时网络状态：'), data.runtime_error || 'network.interface dump 没有返回数据'
			]) : null,
			data.conflict ? E('div', { class: 'alert-message warning' }, [
				E('strong', {}, '检测到外部配置修改：'),
				`在${data.conflict.kind || '网络'}事务的${data.conflict.phase || '窗口'}阶段，配置被其他操作修改。系统保留了外部修改，没有用旧快照覆盖。`,
				E('button', { class: 'btn cbi-button cbi-button-neutral', style: 'margin-left:8px', click: async () => { await callClearConflict(); await this.refresh(); } }, '已了解')
			]) : null,
			task ? this.renderTask(task) : null
		];
	},

	goAdvanced: function(tab, anchor) {
		this.viewMode = 'advanced';
		this.activeTab = tab || 'local';
		this.scrollTarget = anchor || null;
		this.paint();
	},

	goHome: function() {
		this.viewMode = 'home';
		this.paint();
	},

	renderHome: function() {
		const data = this.data || {};
		const task = data.task || null;
		const lan = data.lan || {};
		const wan = data.wan || [];
		const upWans = wan.filter(w => w.up);
		const activeWan = upWans.find(w => w.zone === 'wan') || upWans[0] || null;
		const leaseList = data.leases || [];
		const reservations = data.reservations || [];
		const wifiNames = [];

		for (const s of (lan.ssids || [])) {
			const name = s.ssid || '（隐藏网络）';
			if (!wifiNames.includes(name)) wifiNames.push(name);
		}

		const addressRange = (lan.dhcp && lan.dhcp.start_addr)
			? `${lan.dhcp.start_addr} – ${lan.dhcp.end_addr}`
			: '未配置';
		const statusTitle = activeWan ? '互联网已连接' : '互联网未连接';
		const statusDesc = activeWan
			? `网络连接正常${activeWan.gateway ? '，网关 ' + activeWan.gateway : ''}`
			: '请检查上网线路或宽带连接';

		return [
			E('div', { class: 'nm-head' }, [
				E('div', {}, [
					E('h2', {}, '家庭网络'),
					E('div', { class: 'nm-muted' }, '常用的网络设置都在这里；更专业的配置收在“高级网络”里。')
				]),
				E('div', { class: 'nm-quick-actions' }, [
					E('button', {
						class: 'btn cbi-button cbi-button-neutral',
						click: () => this.goAdvanced('local')
					}, '高级网络'),
					E('button', {
						class: 'btn cbi-button cbi-button-action',
						disabled: (this.loading || this.refreshing) ? 'disabled' : null,
						click: () => this.refresh()
					}, '刷新')
				])
			]),
			...this.renderGlobalNotices(data, task),
			E('div', { class: 'nm-home-status ' + (activeWan ? 'ok' : 'err') }, [
				E('div', { class: 'nm-home-status-icon' }, activeWan ? '✓' : '!'),
				E('div', { class: 'nm-home-status-text' }, [
					E('div', { class: 'nm-home-status-title' }, statusTitle),
					E('div', { class: 'nm-home-status-desc' }, statusDesc)
				]),
				E('div', { class: 'nm-quick-actions' }, [
					E('button', {
						class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
						click: () => {
							if (activeWan && activeWan.editable) this.openWanDialog(activeWan);
							else this.goAdvanced('wan');
						}
					}, '修改上网设置')
				])
			]),
			E('div', { class: 'nm-home-grid' }, [
				E('div', { class: 'nm-home-card' }, [
					E('div', { class: 'nm-home-card-title' }, '家庭网络地址'),
					E('div', { class: 'nm-muted' }, '手机、电脑连接路由器后，用下面的地址访问管理页面。'),
					E('div', { class: 'nm-home-big' }, lan.ipaddr || '—'),
					E('div', { class: 'nm-home-info' }, [
						E('div', {}, [ E('span', {}, '设备地址范围'), E('strong', {}, addressRange) ]),
						E('div', {}, [ E('span', {}, 'Wi-Fi 名称'), E('strong', {}, wifiNames.join('、') || '—') ]),
						E('div', {}, [ E('span', {}, '固定地址'), E('strong', {}, `${reservations.length} 个`) ])
					]),
					E('div', { class: 'nm-actions' }, [
						lan.editable ? E('button', {
							class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
							click: () => this.openLanDialog(lan)
						}, '修改家庭网络') : null,
						E('button', {
							class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
							click: () => this.openReservationDialog(null)
						}, '添加固定地址')
					])
				]),
				E('div', { class: 'nm-home-card' }, [
					E('div', { class: 'nm-home-card-title' }, '已连接设备'),
					E('div', { class: 'nm-muted' }, '正在使用 DHCP 地址的设备。'),
					leaseList.length
						? E('ul', { class: 'nm-home-devices' }, leaseList.slice(0, 6).map(l => E('li', {}, [
							E('strong', {}, l.hostname || '未命名设备'),
							E('span', {}, l.ip || '—')
						])))
						: E('p', { class: 'nm-muted' }, '当前没有设备租约。'),
					leaseList.length > 6 ? E('div', { class: 'nm-note' }, `还有 ${leaseList.length - 6} 台设备`) : null
				]),
				E('div', { class: 'nm-home-card' }, [
					E('div', { class: 'nm-home-card-title' }, 'Wi-Fi'),
					E('div', { class: 'nm-muted' }, '无线设置由 Wi-Fi 管理器独立负责，这里不会改动 Wi-Fi。'),
					wifiNames.length ? E('div', { class: 'nm-home-wifi-list' }, wifiNames.map(n => E('span', { class: 'nm-home-pill' }, n))) : null,
					E('div', { class: 'nm-actions' }, [
						E('button', {
							class: 'btn cbi-button cbi-button-action',
							click: () => { window.location.href = '/cgi-bin/luci/admin/network/wifi-manager'; }
						}, '打开 Wi-Fi 设置')
					])
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '常用操作'),
						E('div', { class: 'nm-muted' }, '这些是家里比较常用、但不算基础的网络设置。')
					])
				]),
				E('div', { class: 'nm-home-action-grid' }, [
					E('button', {
						class: 'nm-home-action', disabled: task ? 'disabled' : null,
						click: () => this.goAdvanced('firewall', 'nm-sec-forward')
					}, [ E('strong', {}, '端口转发 / DMZ'), E('span', {}, '从外网访问家里某台设备') ]),
					E('button', {
						class: 'nm-home-action', disabled: task ? 'disabled' : null,
						click: () => this.goAdvanced('ipv6')
					}, [ E('strong', {}, 'IPv6'), E('span', {}, '查看或调整 IPv6 地址分配') ])
				])
			]),
			E('div', { class: 'nm-home-advanced' }, [
				E('div', {}, [
					E('div', { class: 'nm-home-advanced-title' }, '高级网络'),
					E('div', { class: 'nm-muted' }, '按用途分组的上网、网口、安全、IPv6 与 DNS 设置；技术细节默认收起')
				]),
				E('button', { class: 'btn cbi-button cbi-button-action', click: () => this.goAdvanced('local') }, '进入高级网络')
			]),
			E('div', { class: 'nm-note' }, '本页是独立的网络管理模块；Wi-Fi 在 Wi-Fi 管理器中设置。访客/IoT 暂不做。')
		];
	},

	content: function() {
		const data = this.data || {};

		if (!data.ok) {
			return [
				E('div', { class: 'nm-head' }, [
					E('div', {}, E('h2', {}, '家庭网络')),
					E('button', { class: 'btn cbi-button cbi-button-action', click: () => this.refresh() }, '刷新')
				]),
				E('div', { class: 'alert-message error' }, data.error || '无法读取网络概览')
			];
		}

		if (this.viewMode === 'advanced')
			return this.renderAdvanced();

		return this.renderHome();
	},

	renderAdvanced: function() {
		const data = this.data || { ok: false, task: null, networks: [], wan: [], ports: [], bridges: [], zones: [] };
		const task = data.task || null;

		if (!data.ok) {
			return [
				E('div', { class: 'nm-head' }, [
					E('div', {}, E('h2', {}, '高级网络')),
					E('button', { class: 'btn cbi-button cbi-button-action', click: () => this.refresh() }, '刷新')
				]),
				E('div', { class: 'alert-message error' }, data.error || '无法读取网络概览')
			];
		}

		const tab = this.activeTab || 'local';
		const nav = [
			[ 'local', '家庭网络', '地址分配与固定 IP' ],
			[ 'wan', '上网设置', '宽带连接与线路优先级' ],
			[ 'ipv6', 'IPv6', '设备 IPv6 地址分配' ],
			[ 'ports', '网口与网桥', '每个网口的用途与合并' ],
			[ 'firewall', '安全与转发', '外网访问、转发与隔离' ],
			[ 'dns', 'DNS', '域名解析与加密 DNS' ]
		];
		let tabContent;

		if (tab === 'wan')
			tabContent = this.renderWanTab(data, task);
		else if (tab === 'ports')
			tabContent = this.renderPortsTab(data, task);
		else if (tab === 'ipv6')
			tabContent = this.renderIpv6Tab(data, task);
		else if (tab === 'firewall')
			tabContent = this.renderFirewallTab(data, task);
		else if (tab === 'dns')
			tabContent = this.renderDnsTab(data, task);
		else
			tabContent = this.renderLocalTab(data, task);

		return [
			E('div', { class: 'nm-head' }, [
				E('div', {}, [
					E('h2', {}, '高级网络'),
					E('div', { class: 'nm-muted' }, '按要做的事分组；看不懂的术语和原始字段收在“技术细节”里。所有修改都需要确认，未确认会自动回滚。')
				]),
				E('div', { class: 'nm-quick-actions' }, [
					E('button', { class: 'btn cbi-button cbi-button-neutral', click: () => this.goHome() }, '← 返回常用版'),
					E('button', {
						class: 'btn cbi-button cbi-button-action', disabled: (this.loading || this.refreshing) ? 'disabled' : null,
						click: () => this.refresh()
					}, '刷新')
				])
			]),
			...this.renderGlobalNotices(data, task),
			E('div', { class: 'nm-adv-nav', role: 'tablist', 'aria-label': '高级网络分类' }, nav.map(t => E('button', {
				class: 'nm-adv-nav-item' + (tab === t[0] ? ' active' : ''),
				role: 'tab',
				type: 'button',
				'aria-selected': tab === t[0] ? 'true' : 'false',
				click: () => this.switchTab(t[0])
			}, [
				E('span', { class: 'nm-adv-nav-name' }, t[1]),
				E('span', { class: 'nm-adv-nav-desc' }, t[2])
			]))),
			E('div', { class: 'nm-tab-content', role: 'tabpanel' }, tabContent),
			E('div', { class: 'nm-note' }, '本页是独立的“网络管理”模块，不会修改 Wi‑Fi 设置；访客/IoT 模板暂未提供。')
		];
	},

	renderLocalTab: function(data, task) {
		const networks = data.networks || [];
		const reservations = data.reservations || [];
		const leases = data.leases || [];
		return [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, '家庭网络与地址分配'),
					E('p', {}, '决定路由器给家里设备分配哪个网段的地址、设备能拿到哪些地址，以及哪些设备永远使用同一个 IP。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '网络'),
						E('div', { class: 'nm-muted' }, '主网络供全屋设备使用；额外网段适合访客、IoT 或测试环境，需要先有网桥或 VLAN。')
					]),
					E('button', {
						class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
						click: () => this.openLocalNetworkDialog(null)
					}, '新增额外网段')
				]),
				E('div', { class: 'nm-grid' }, networks.map(n => this.renderNetworkCard(n, task)))
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '固定设备地址'),
						E('div', { class: 'nm-muted' }, '让某台设备每次都拿到同一个 IP。适合 NAS、打印机、摄像头或要开放端口的设备；设备重新连接后生效。')
					]),
					E('button', {
						class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
						click: () => this.openReservationDialog(null)
					}, '添加固定地址')
				]),
				this.renderReservations(reservations, task)
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '已连接设备'),
						E('div', { class: 'nm-muted' }, `当前有 ${leases.length} 台设备通过 DHCP 获取了地址；固定地址在上面的列表里管理。`)
					])
				]),
				leases.length
					? detailsEl(`查看设备租约（${leases.length} 台）`, this.renderLeases(leases))
					: E('p', { class: 'nm-muted' }, '当前没有设备租约。')
			])
		];
	},

	renderNetworkCard: function(n, task) {
		const dhcp = n.dhcp || {};
		const ssids = [];
		for (const s of (n.ssids || [])) {
			const name = s.ssid || '（隐藏网络）';
			if (!ssids.includes(name)) ssids.push(name);
		}
		const dhcpOff = dhcp.enabled === false;
		const poolText = dhcpOff ? 'DHCP 已关闭（设备需手动设置地址）' : (dhcp.start_addr ? `${dhcp.start_addr} – ${dhcp.end_addr}` : '未配置');
		const children = [
			E('div', { class: 'nm-card-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-title' }, n.primary ? '家庭网络（主网络）' : (n.title || n.name)),
					E('div', { class: 'nm-muted' }, n.primary ? '全屋设备默认使用这个网络' : '额外网段')
				]),
				E('span', { class: 'nm-chip ' + (n.up ? 'good' : 'bad') }, n.up ? '已连接' : '未运行')
			]),
			E('div', { class: 'nm-home-big' }, n.ipaddr || '—'),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '设备可获得的地址'), E('strong', {}, poolText) ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '地址租期'), E('strong', {}, dhcpOff ? '—' : leaseText(dhcp.leasetime)) ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '本网络下发的 DNS'), E('strong', {}, (dhcp.dns && dhcp.dns.length) ? dhcp.dns.join('、') : '自动（使用路由器）') ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, 'Wi‑Fi 名称'), E('strong', {}, ssids.join('、') || '未绑定 Wi‑Fi') ])
		];

		if (n.editable) {
			const actions = [];

			if (n.primary) {
				actions.push(E('button', {
					class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
					click: () => this.openLanDialog(n)
				}, '修改家庭网络'));
			}
			else {
				actions.push(E('button', {
					class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
					click: () => this.openLocalNetworkDialog(n)
				}, '编辑'));
				actions.push(E('button', {
					class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null,
					click: () => this.deleteLocalNetwork(n)
				}, '删除'));
			}

			children.push(E('div', { class: 'nm-actions', style: 'margin-top:10px' }, actions));
		}

		children.push(detailsEl('技术细节', detailGrid([
			[ '配置标识', n.name ],
			[ '接口 → 设备', `${n.name} → ${n.device || '—'}` ],
			[ '连接方式', n.proto || '—' ],
			[ '安全区域', n.zone || '未加入' ],
			[ 'DHCP 地址池', dhcpOff ? '已关闭' : (dhcp.start_addr ? `${dhcp.start_addr} – ${dhcp.end_addr}` : '—') ],
			[ 'DHCP 地址数', dhcp.limit != null ? String(dhcp.limit) : '—' ],
			[ '运行时地址', (n.runtime_ipv4 || []).join('、') || '—' ],
			[ '网桥 / 无线成员', (n.bridge_members || []).join('、') || '—' ],
			[ '是否可编辑', n.editable ? '可编辑' : '只读' ]
		])));

		return E('div', { class: 'nm-card' }, children);
	},

	renderWanTab: function(data, task) {
		const all = data.wan || [];
		const wan6 = all.find(w => w.proto === 'dhcpv6' || w.name === 'wan6') || null;
		const wanList = all.filter(w => w !== wan6);
		const priorityList = wanList.filter(w => w.zone === 'wan');
		const content = [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, '上网设置'),
					E('p', {}, '决定路由器怎样连上宽带：自动获取、固定 IP 或宽带拨号。有多条上网线路时，还可以指定先用哪一条、哪一条备用。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '上网线路'),
						E('div', { class: 'nm-muted' }, '修改后当前连接可能短暂中断，请在倒计时内确认。')
					])
				]),
				wanList.length
					? E('div', { class: 'nm-wan-grid' }, wanList.map(w => this.renderWanCard(w, task)))
					: E('p', { class: 'nm-muted' }, '没有可配置的上网线路。'),
				wan6 ? E('div', { class: 'nm-note' }, `另有 IPv6 上游 ${wan6.name}（${wan6.up ? '已连接' : '未连接'}，只读）；IPv6 地址分配请在“IPv6”中查看。`) : null
			])
		];

		if (priorityList.length > 1) {
			content.push(E('div', { class: 'nm-panel', id: 'nm-wan-priority' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '多线路优先级'),
						E('div', { class: 'nm-muted' }, '数字越小越优先。例如主线路设为 10、备用线路设为 20；主线路断开后系统会自动改用备用线路。')
					])
				]),
				E('div', { class: 'nm-priority-list' }, priorityList.map(w => E('div', { class: 'nm-priority-item' }, [
					E('div', { class: 'nm-priority-main' }, [
						E('div', { class: 'nm-priority-name' }, [
							w.name === 'wan' ? '主上网线路' : '上网线路 ' + w.name,
							E('span', { class: 'nm-chip ' + (w.up ? 'good' : 'gray'), style: 'margin-left:8px' }, w.up ? '已连接' : '未连接')
						]),
						E('div', { class: 'nm-priority-desc' }, `${protocolName(w.proto)} · ${w.metric != null ? '优先级数值 ' + w.metric + '（越小越优先）' : '自动（未设置优先级）'}`)
					]),
					E('button', {
						class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
						click: () => this.openWanPriorityDialog(w)
					}, '调整优先级')
				]))),
				detailsEl('优先级是怎么工作的？', [
					E('p', { style: 'margin:0' }, '系统通过路由的 metric（优先级数值）决定默认出口：数值越小越优先。主线路设为 10、备用线路设为 20 后，路由表会优先走主线路；主线路不可用时自动落到备用线路。'),
					E('p', { style: 'margin:6px 0 0' }, '这不等同于 mwan3 的按应用分流或按比例负载均衡；需要那类能力时再单独配置。')
				])
			]));
		}

		return content;
	},

	renderWanCard: function(w, task) {
		const up = w.up;
		const title = w.name === 'wan' ? '主上网线路' : '上网线路 ' + w.name;
		const rows = [
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '上网方式'), E('strong', {}, protocolName(w.proto)) ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '当前 IP 地址'), E('strong', {}, (w.ipv4 && w.ipv4.length) ? w.ipv4.join('、') : '未获取') ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '网关'), E('strong', {}, w.gateway || '—') ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, 'DNS'), E('strong', {}, (w.dns && w.dns.length) ? w.dns.join('、') : '—') ])
		];

		if (w.proto === 'pppoe') {
			rows.push(E('div', { class: 'nm-wan-row' }, [ E('span', {}, '宽带账号'), E('strong', {}, w.username || '未设置') ]));
			rows.push(E('div', { class: 'nm-wan-row' }, [ E('span', {}, '宽带密码'), E('strong', {}, w.has_password ? '已保存（不显示）' : '未设置') ]));
		}

		return E('div', { class: 'nm-wan-card' + (up ? ' up' : '') }, [
			E('div', { class: 'nm-wan-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-wan-title' }, title),
					E('div', { class: 'nm-muted' }, `接口 ${w.name} · ${protocolName(w.proto)}`)
				]),
				E('span', { class: 'nm-chip ' + (up ? 'good' : 'bad') }, up ? '已连接' : '未连接')
			]),
			...rows,
			E('div', { class: 'nm-actions', style: 'margin-top:6px' }, [
				w.editable ? E('button', {
					class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
					click: () => this.openWanDialog(w)
				}, '修改上网设置') : E('span', { class: 'nm-chip gray' }, '只读')
			]),
			detailsEl('技术细节', detailGrid([
				[ '设备', w.device || '—' ],
				[ '安全区域', w.zone || '—' ],
				[ '优先级数值', w.metric != null ? String(w.metric) : '未设置（默认）' ],
				[ '配置地址', w.config_ipaddr || '—' ],
				[ '配置网关', w.config_gateway || '—' ],
				[ '配置 DNS', (w.config_dns || []).join('、') || '—' ]
			]))
		]);
	},

	renderPortsTab: function(data, task) {
		const ports = (data.ports || []).filter(p => !p.internal);
		const bridges = data.bridges || [];
		const vlans = data.vlans || [];
		return [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, '网口与网桥'),
					E('p', {}, '每个网口都可以决定用途：接家里设备（家庭网络）、接宽带（上网口），或者暂时不用。网桥把多个网口和无线合并成一个网络；家用一般保持默认即可。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '网口用途'),
						E('div', { class: 'nm-muted' }, '点“改用途”切换这个端口的角色。切换瞬间该端口上的连接会中断，保存后需在倒计时内确认。')
					])
				]),
				ports.length
					? E('div', { class: 'nm-port-grid2' }, ports.map(p => this.renderPortTile(p, task)))
					: E('p', { class: 'nm-muted' }, '没有可显示的物理网口。'),
				detailsEl('网口名称和速率是怎么来的？', [
					E('p', { style: 'margin:0' }, '端口名称、是否插线、协商速率来自系统的实时网络状态；“归属”来自当前配置。内置以太网口和 Pon 口会随硬件不同而变化。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '网桥'),
						E('div', { class: 'nm-muted' }, '网桥把多个网口（以及无线）合成一个二层网络，供上面的“家庭网络”使用。')
					]),
					E('button', {
						class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
						click: () => this.openBridgeDialog(null)
					}, '新建网桥')
				]),
				this.renderBridges(bridges, task)
			]),
			E('div', { class: 'nm-panel' }, [
				detailsEl('VLAN 子接口（专业人员）', [
					E('p', { class: 'nm-panel-lead' }, '把一个物理网口拆成带 802.1Q 标签的虚拟网口，一般只用于连接交换机、光猫的 IPTV 或企业网络。普通家庭网络不需要设置。创建后可在这里把它分配为额外网段的设备。'),
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, E('h3', {}, 'VLAN 子接口')),
						E('button', {
							class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
							click: () => this.openVlanDialog(null)
						}, '新建 VLAN')
					]),
					this.renderVlans(vlans, task)
				], vlans.length > 0)
			])
		];
	},

	renderPortTile: function(p, task) {
		const roleCls = p.role === 'wan' ? 'bad' : p.role === 'lan' ? 'good' : p.role === 'other' ? 'blue' : 'gray';
		return E('div', { class: 'nm-port-tile' }, [
			E('div', { class: 'nm-port-tile-head' }, [
				E('span', { class: 'nm-port-tile-name' }, p.name),
				E('span', { class: 'nm-chip ' + roleCls }, roleName(p.role))
			]),
			E('div', { class: 'nm-port-tile-meta' }, [
				E('span', { class: 'nm-dot' + (p.carrier ? ' on' : '') }),
				linkState(p),
				p.carrier && p.speed ? ' · ' + speedLabel(p.speed) : ''
			]),
			E('div', { class: 'nm-port-tile-meta' }, [
				E('b', {}, '归属：'),
				p.owner || '未归属',
				p.bridge ? ' · 网桥 ' + p.bridge : ''
			]),
			E('div', { class: 'nm-actions' }, [
				E('button', {
					class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
					click: () => this.openPortRoleDialog(p)
				}, '改用途')
			])
		]);
	},

	switchTab: function(tab) {
		this.activeTab = tab;
		this.paint();
	},

	renderTask: function(task) {
		const remain = task.remaining != null ? task.remaining : Math.max(0, (task.deadline || 0) - Math.floor(Date.now() / 1000));
		this.taskAnchor = { id: task.id, remaining: remain, at: Date.now() };
		const pending = task.phase === 'pending_confirm';
		const confirmed = task.phase === 'confirmed';
		const kindNames = {
			wan: '上网线路', reservation: '固定地址', bridge: '网桥', local_network: '额外网段',
			ipv6: '家庭 IPv6', firewall_zone: '安全区域', port_forward: '端口转发', dmz: 'DMZ',
			wan_priority: '线路优先级', dns: 'DNS', port_role: '网口用途', vlan: 'VLAN'
		};
		const scope = task.kind === 'dns'
			? ({ auto: '自动 DNS', custom: '自定义 DNS', doh: '加密 DNS（DoH）' }[task.target] || 'DNS')
			: (kindNames[task.kind] || '网络') + (task.target ? ` ${task.target}` : '');
		const title = pending ? `${scope} 新配置已生效，请确认保留` : confirmed ? '配置已确认，正在清理临时地址' : '网络配置任务';
		let desc;

		if (pending) {
			desc = [
				'剩余 ', E('span', { class: 'nm-countdown' }, String(remain)), ' 秒。',
				task.new_host && task.old_host && task.new_host !== task.old_host
					? `旧地址 ${hostPort(task.old_host)} 仅在试用期内保留；新地址 ${hostPort(task.new_host)} 现在已可用。`
					: '',
				' 未确认或点击立即回滚会恢复修改前的配置。'
			];
		}
		else if (confirmed)
			desc = '配置已确认，临时管理地址正在清理。若 LAN 地址已改变，请按页面提示切换到新地址并重新登录。';
		else
			desc = '请刷新页面查看当前状态。';

		return E('div', { class: 'nm-task' }, [
			E('div', {}, [
				E('strong', { class: 'nm-task-title' }, title),
				E('div', { class: 'nm-task-desc' }, desc)
			]),
			pending ? E('div', { class: 'nm-actions' }, [
				E('button', { class: 'btn cbi-button cbi-button-apply important', click: () => this.confirmTask(task.id) }, '确认保留'),
				E('button', { class: 'btn cbi-button cbi-button-reset', click: () => this.rollbackTask(task.id) }, '立即回滚')
			]) : null
		]);
	},

	renderReservations: function(list, task) {
		if (!list.length)
			return E('p', { class: 'nm-muted' }, '还没有固定地址。点击“添加固定地址”为设备保留一个 IP。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '设备名称'), E('th', {}, 'MAC 地址'), E('th', {}, '固定 IP'), E('th', {}, '操作')
			])),
			E('tbody', {}, list.map(r => E('tr', {}, [
				E('td', {}, E('strong', {}, r.name || '未命名设备')),
				E('td', {}, (r.macs || []).join(', ') || '—'),
				E('td', {}, E('strong', {}, r.ip || '—')),
				E('td', {}, E('div', { class: 'nm-actions' }, [
					E('button', {
						class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
						click: () => this.openReservationDialog(r)
					}, '编辑'),
					E('button', {
						class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null,
						click: () => this.deleteReservation(r)
					}, '删除')
				]))
			])))
		]));
	},

	renderLeases: function(list) {
		if (!list.length)
			return E('p', { class: 'nm-muted' }, '当前没有动态 DHCP 租约（或 dnsmasq 租约文件为空）。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '设备名称'), E('th', {}, 'IP 地址'), E('th', {}, 'MAC 地址'), E('th', {}, '租约到期')
			])),
			E('tbody', {}, list.map(l => E('tr', {}, [
				E('td', {}, l.hostname || '未命名设备'),
				E('td', {}, l.ip || '—'),
				E('td', {}, l.mac || '—'),
				E('td', {}, l.expires ? new Date(l.expires * 1000).toLocaleString() : '—')
			])))
		]));
	},

	renderIpv6Tab: function(data, task) {
		const lan = data.lan || {};
		const v6 = lan.ipv6 || {};
		const wan6 = (data.wan || []).find(w => w.proto === 'dhcpv6' || w.name === 'wan6') || null;
		const enabled = v6.enabled !== false;
		const enabledCb = E('input', { type: 'checkbox', checked: enabled ? 'checked' : null });
		const prefixInput = E('input', { type: 'text', value: String(v6.prefix_len || 60) });
		const raCb = E('input', { type: 'checkbox', checked: v6.ra !== false ? 'checked' : null });
		const dhcp6Cb = E('input', { type: 'checkbox', checked: v6.dhcpv6 === true ? 'checked' : null });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const sync = () => {
			prefixInput.disabled = !enabledCb.checked;
			raCb.disabled = !enabledCb.checked;
			dhcp6Cb.disabled = !enabledCb.checked;
		};
		enabledCb.addEventListener('change', sync);
		sync();

		const form = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '为家里的设备分配 IPv6 地址。通常保持开启即可；上游是否提供 IPv6 由运营商和 WAN6 决定。'),
			E('div', { class: 'nm-impact' }, '影响：关闭后新设备将拿不到 IPv6 地址，已有 IPv6 连接会失效；只影响家庭网络，不会改动运营商侧的上网配置。保存后请在倒计时内确认，否则自动恢复。'),
			field('IPv6 地址分配', E('label', { class: 'nm-check' }, [ enabledCb, '为家庭设备启用 IPv6 地址分配' ]), '默认开启。关闭后家庭网络不再下发 IPv6 地址。'),
			E('div', { class: 'nm-info-strip' }, `当前：${enabled ? '已开启' : '已关闭'}；前缀长度 ${v6.prefix_len ?? '—'}；自动分配地址${v6.ra === false ? '已关闭' : '已开启'}；DHCPv6 ${v6.dhcpv6 ? '已开启' : '已关闭'}。`),
			detailsEl('高级选项（前缀长度、自动分配、DHCPv6）', [
				field('IPv6 前缀长度', prefixInput, '通常保持 60。只有运营商或特殊组网要求时才需要修改（1–128）。'),
				field('自动分配地址（SLAAC）', E('label', { class: 'nm-check' }, [ raCb, '让设备自动生成 IPv6 地址（推荐开启）' ]), '关闭后设备不能自动获得地址；一般只在只测试 DHCPv6 时关闭。'),
				field('DHCPv6 地址分配', E('label', { class: 'nm-check' }, [ dhcp6Cb, '由路由器分配有状态的 IPv6 地址' ]), '开启后，部分设备会额外获得一个由 DHCPv6 管理的地址；可与自动分配同时使用。')
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', {
					class: 'btn cbi-button-action important', disabled: task ? 'disabled' : null,
					click: async () => {
						hideDialogError(errorNode);
						this.loading = true;
						try {
							let res = await callUpdateIpv6(this.data.revision, enabledCb.checked ? '1' : '0', prefixInput.value.trim(), raCb.checked ? '1' : '0', dhcp6Cb.checked ? '1' : '0');
							this.loading = false;
							if (!res || res.ok !== true) { showDialogError(errorNode, res?.error || '保存 IPv6 设置失败'); return; }
							this.error = ''; this.notice = ''; this.timedOut = false;
							await this.refresh();
						}
						catch (e) { this.loading = false; showDialogError(errorNode, e.message || String(e)); }
					}
				}, '保存并确认')
			])
		]);

		const upstreamCard = wan6 ? E('div', { class: 'nm-wan-card' + (wan6.up ? ' up' : '') }, [
			E('div', { class: 'nm-wan-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-wan-title' }, '运营商的 IPv6'),
					E('div', { class: 'nm-muted' }, `接口 ${wan6.name} · 只读`)
				]),
				E('span', { class: 'nm-chip ' + (wan6.up ? 'good' : 'bad') }, wan6.up ? '已连接' : '未连接')
			]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '获取方式'), E('strong', {}, protocolName(wan6.proto)) ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '当前 IPv6'), E('strong', {}, (wan6.ipv6 || []).join('、') || '未获取') ])
		]) : E('p', { class: 'nm-muted' }, '没有找到 IPv6 上游接口（wan6）。');

		const lanCard = E('div', { class: 'nm-wan-card' + ((lan.runtime_ipv6 || []).length ? ' up' : '') }, [
			E('div', { class: 'nm-wan-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-wan-title' }, '家庭网络的 IPv6'),
					E('div', { class: 'nm-muted' }, '当前下发给设备的地址前缀')
				]),
				E('span', { class: 'nm-chip ' + (enabled ? 'good' : 'gray') }, enabled ? '已启用' : '已关闭')
			]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '当前 IPv6 地址'), E('strong', {}, (lan.runtime_ipv6 || []).join('、') || '未分配') ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, '自动分配地址'), E('strong', {}, v6.ra === false ? '已关闭' : '已开启') ]),
			E('div', { class: 'nm-wan-row' }, [ E('span', {}, 'DHCPv6'), E('strong', {}, v6.dhcpv6 ? '已开启' : '已关闭') ])
		]);

		return [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, 'IPv6'),
					E('p', {}, 'IPv6 是新一代互联网地址。运营商提供 IPv6 时，家里的设备可以自动获得 IPv6 地址；不确定时保持默认即可。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, 'IPv6 状态'),
						E('div', { class: 'nm-muted' }, '上面是运营商侧（只读），下面是家庭网络当前状态。')
					])
				]),
				E('div', { class: 'nm-wan-grid' }, [ upstreamCard, lanCard ])
			]),
			E('div', { class: 'nm-panel', id: 'nm-ipv6-settings' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '家庭网络的 IPv6 分配'),
						E('div', { class: 'nm-muted' }, '一个总开关控制是否给设备分配 IPv6；更多选项默认收起。')
					])
				]),
				form
			])
		];
	},

	renderFirewallTab: function(data, task) {
		const fw = data.firewall || { zones: data.zones || [], redirects: [], dmz: { enabled: false, dest_ip: '' } };
		const zones = fw.zones || [];
		const redirects = fw.redirects || [];
		const dmz = fw.dmz || { enabled: false, dest_ip: '' };
		const dmzActive = !!(dmz.enabled && dmz.dest_ip);

		const redirectItems = redirects.map(r => {
			const proto = r.proto === 'tcp udp' ? 'TCP + UDP' : String(r.proto || 'tcp').toUpperCase();
			const ext = r.src_dport || '—';
			const destIp = r.dest_ip || '—';
			const destPort = r.dest_port || r.src_dport || '—';
			return E('div', { class: 'nm-rule-item' }, [
				E('div', { class: 'nm-rule-main' }, [
					E('div', { class: 'nm-rule-name' }, [
						r.name || '未命名规则',
						E('span', { class: 'nm-chip ' + (r.enabled ? 'good' : 'gray'), style: 'margin-left:8px' }, r.enabled ? '已启用' : '已停用')
					]),
					E('div', { class: 'nm-rule-addr' }, `外网 ${proto} ${ext} → ${destIp}:${destPort}`)
				]),
				E('div', { class: 'nm-actions' }, [
					E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openRedirectDialog(r) }, '编辑'),
					E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteRedirect(r) }, '删除')
				])
			]);
		});

		return [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, '安全与转发'),
					E('p', {}, '从外网访问家里设备、把一台设备完全暴露到外网，以及划分不同信任程度的网络。能用端口转发解决的，优先用端口转发而不是 DMZ。')
				])
			]),
			E('div', { class: 'nm-panel', id: 'nm-sec-forward' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '端口转发'),
						E('div', { class: 'nm-muted' }, '只开放指定的端口到家里一台设备。常见用途：远程桌面、远程管理、监控或私有云。')
					]),
					E('button', { class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null, click: () => this.openRedirectDialog(null) }, '添加端口转发')
				]),
				redirectItems.length
					? E('div', { class: 'nm-rule-list' }, redirectItems)
					: E('p', { class: 'nm-muted' }, '还没有端口转发规则。'),
				detailsEl('端口转发和 DMZ 有什么区别？', [
					E('p', { style: 'margin:0' }, '端口转发只开放你指定的端口，其他端口仍然被挡住，更安全、更常用。DMZ 会把一台设备的全部端口都暴露到外网，只在特殊情况下使用。两者都需要目标设备有一个固定 IP，才能保证重启后规则仍然指向它。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '外网完全访问（DMZ）'),
						E('div', { class: 'nm-muted' }, '把一台设备的所有端口都对公网开放，风险较高。')
					])
				]),
				E('div', { class: 'nm-rule-item' }, [
					E('div', { class: 'nm-rule-main' }, [
						E('div', { class: 'nm-rule-name' }, [
							'DMZ 主机',
							E('span', { class: 'nm-chip ' + (dmzActive ? 'warn' : 'gray'), style: 'margin-left:8px' }, dmzActive ? '已开启' : '已关闭')
						]),
						E('div', { class: 'nm-rule-addr' }, dmzActive ? `${dmz.dest_ip} 的所有端口都对公网开放` : '未设置')
					]),
					E('div', { class: 'nm-actions' }, [
						E('button', {
							class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
							click: () => this.openDmzDialog(dmz)
						}, dmzActive ? '修改 DMZ' : '设置 DMZ')
					])
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '安全区域'),
						E('div', { class: 'nm-muted' }, '区域用来区分信任程度：例如家庭网络可以访问路由器，访客网络只能上网。内置的“家庭网络”“上网区域”不建议随意修改。')
					]),
					E('button', { class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null, click: () => this.openZoneDialog(null) }, '新建区域')
				]),
				zones.length
					? E('div', { class: 'nm-zone-grid' }, zones.map(z => this.renderZoneCard(z, task)))
					: E('p', { class: 'nm-muted' }, '没有安全区域。')
			]),
			E('div', { class: 'nm-note' }, '当前提供端口转发、DMZ 和安全区域；尚未提供自由编辑防火墙规则、UPnP 和 IPv6 端口转发。')
		];
	},

	renderZoneCard: function(z, task) {
		const builtin = z.name === 'lan' || z.name === 'wan';
		const nets = z.networks || [];
		const title = z.name === 'lan' ? '家庭网络区域' : z.name === 'wan' ? '上网区域' : '区域 ' + z.name;
		const subtitle = z.name === 'lan' ? '家庭设备默认所在的区域' : z.name === 'wan' ? '连接运营商、负责共享上网的区域' : '自定义的安全区域';
		const lines = [
			[ '包含网络', nets.length ? nets.join('、') : '未加入任何网络' ],
			[ '设备访问路由器', z.input === 'ACCEPT' ? '允许' : '不允许' ],
			[ '路由器访问外部', z.output === 'ACCEPT' ? '允许' : '不允许' ],
			[ '数据转发', z.forward === 'ACCEPT' ? '允许' : '不允许' ],
			[ '共享上网（NAT）', z.masq ? '开启' : '关闭' ],
			[ '访问互联网', z.name === 'wan' ? '—（这是上网区域本身）' : (z.allow_wan ? '允许' : '不允许') ]
		];
		const actions = [];
		actions.push(E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openZoneDialog(z) }, '编辑'));
		if (!builtin)
			actions.push(E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteZone(z) }, '删除'));

		return E('div', { class: 'nm-zone-card' }, [
			E('div', { class: 'nm-zone-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-zone-name' }, title),
					E('div', { class: 'nm-muted' }, subtitle)
				]),
				E('span', { class: 'nm-chip gray' }, builtin ? '内置区域' : '自定义')
			]),
			E('div', { class: 'nm-zone-lines' }, lines.map(l => E('div', {}, [ E('span', {}, l[0]), E('strong', {}, l[1]) ]))),
			E('div', { class: 'nm-actions' }, actions),
			detailsEl('技术细节', detailGrid([
				[ '配置标识', z.section || '—' ],
				[ '入站（input）', z.input || '—' ],
				[ '出站（output）', z.output || '—' ],
				[ '转发（forward）', z.forward || '—' ],
				[ '地址伪装（MASQ）', z.masq ? '开启' : '关闭' ],
				[ 'MTU 修复（mtu_fix）', z.mtu_fix ? '开启' : '关闭' ],
				[ '访问 WAN（allow_wan）', z.name === 'wan' ? '—' : (z.allow_wan ? '允许' : '不允许') ]
			]))
		]);
	},

	openDmzDialog: function(dmz) {
		const enabledCb = E('input', { type: 'checkbox', checked: dmz.enabled ? 'checked' : null });
		const ipInput = E('input', { type: 'text', value: dmz.dest_ip || '', placeholder: '例如 192.168.105.20', spellcheck: 'false', autocomplete: 'off' });
		const devices = collectDevices(this.data);
		const picker = E('select', { class: 'cbi-input-select' }, [
			optionEl('', '手动输入 IP 地址', !devices.some(d => d.ip === dmz.dest_ip)),
			...devices.map(d => optionEl(d.ip, `${d.name || '未命名设备'} · ${d.ip}${d.reserved ? ' · 已固定' : ''}`, d.ip === dmz.dest_ip))
		]);
		picker.addEventListener('change', () => { if (picker.value) ipInput.value = picker.value; });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, 'DMZ 会把公网上访问这台设备的全部端口都转给它。能用端口转发解决的，建议优先用端口转发。'),
			E('div', { class: 'nm-warning' }, '开启后这台设备等于直接暴露在公网上。请先确认它自身的防火墙和登录密码是安全的，并建议在“家庭网络 → 固定设备地址”里给它固定 IP。'),
			field('选择设备', picker, '从已连接或已固定地址的设备中选择，也可以手动输入 IP。'),
			field('DMZ 主机 IP', ipInput, '必须位于家庭网络网段内，且不能是路由器自身、网络地址或广播地址。'),
			field('状态', E('label', { class: 'nm-check' }, [ enabledCb, '启用 DMZ（把全部端口转给这台设备）' ])),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important', disabled: this.data.task ? 'disabled' : null,
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('保存 DMZ 设置');
						try {
							let res = await callSaveDmz(this.data.revision, enabledCb.checked ? '1' : '0', ipInput.value.trim());
							if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存 DMZ 失败'); ui.showModal('外网完全访问（DMZ）', body); return; }
							this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
						} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
					}
				}, '保存并确认')
			])
		]);
		ui.showModal('外网完全访问（DMZ）', body);
	},

	openZoneDialog: function(existing) {
		const builtin = existing && (existing.name === 'lan' || existing.name === 'wan');
		const nameInput = E('input', { type: 'text', value: existing?.name || '', disabled: existing ? 'disabled' : null });
		const netNames = [];
		for (const n of (this.data.networks || [])) if (!netNames.includes(n.name)) netNames.push(n.name);
		for (const n of (this.data.wan || [])) if (!netNames.includes(n.name)) netNames.push(n.name);
		const selected = existing?.networks || [];
		const netBoxes = netNames.map(name => {
			const cb = E('input', { type: 'checkbox', checked: selected.includes(name) ? 'checked' : null, value: name });
			return { name: name, cb: cb };
		});
		const netGrid = E('div', { class: 'nm-port-grid' }, netBoxes.map(x => E('label', {}, [ x.cb, x.name ])));
		const policySel = (value, dflt) => {
			const v = value || dflt;
			return E('select', { class: 'cbi-input-select' }, [
				[ 'ACCEPT', '允许（放行）' ],
				[ 'REJECT', '拒绝（返回错误）' ],
				[ 'DROP', '丢弃（不回应）' ]
			].map(x => optionEl(x[0], x[1], x[0] === v)));
		};
		const inputSel = policySel(existing?.input, 'REJECT');
		const outputSel = policySel(existing?.output, 'ACCEPT');
		const forwardSel = policySel(existing?.forward, 'REJECT');
		const masqCb = E('input', { type: 'checkbox', checked: existing?.masq ? 'checked' : null });
		const mtuCb = E('input', { type: 'checkbox', checked: existing?.mtu_fix ? 'checked' : null });
		const allowWanCb = E('input', { type: 'checkbox', checked: existing ? (existing.allow_wan ? 'checked' : null) : 'checked', disabled: existing?.name === 'wan' ? 'disabled' : null });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		let templateBox = null;
		if (!builtin) {
			const initial = existing ? 'custom' : 'guest';
			templateBox = E('div', { class: 'nm-choice-grid' }, [
				choice('nm-zone-template', 'family', '家庭 / 可信网络', '允许设备访问路由器，也允许该区域内的设备互相通信。', initial === 'family'),
				choice('nm-zone-template', 'guest', '访客 / IoT 网络（推荐）', '设备不能访问路由器管理页面，也不能互相通信，但仍可上网。适合访客、摄像头、IoT。', initial === 'guest'),
				choice('nm-zone-template', 'custom', '自定义', '自己决定下面的每一项策略。', initial === 'custom')
			]);
			const markCustom = () => {
				const r = templateBox.querySelector('input[value="custom"]');
				if (r) r.checked = true;
			};
			const applyTemplate = () => {
				const picked = (templateBox.querySelector('input:checked') || {}).value;
				if (picked === 'family') {
					inputSel.value = 'ACCEPT'; outputSel.value = 'ACCEPT'; forwardSel.value = 'ACCEPT';
					masqCb.checked = false; mtuCb.checked = false; allowWanCb.checked = true;
				}
				else if (picked === 'guest') {
					inputSel.value = 'REJECT'; outputSel.value = 'ACCEPT'; forwardSel.value = 'REJECT';
					masqCb.checked = false; mtuCb.checked = false; allowWanCb.checked = true;
				}
			};
			templateBox.addEventListener('change', applyTemplate);
			for (const s of [ inputSel, outputSel, forwardSel ]) s.addEventListener('change', markCustom);
			for (const c of [ masqCb, mtuCb, allowWanCb ]) c.addEventListener('change', markCustom);
			if (!existing) applyTemplate();
		}

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, existing ? '修改这个安全区域的成员和访问策略。修改内置区域可能影响当前访问。' : '新建一个安全区域，用来区分信任程度不同的网络。'),
			E('div', { class: 'nm-impact' }, '影响：保存后需要确认，未确认会自动回滚。新区域默认只能上网，不能访问路由器，也不能访问家庭网络里的设备。'),
			templateBox ? field('用途（快速填充）', templateBox, '选择一个场景会自动填好下面的策略，你仍可以逐项调整。') : null,
			field('区域名称', nameInput, '创建后不可改名；1–16 个字母、数字、下划线、点或横线。'),
			field('包含的网络', netGrid, '一个网络只能属于一个安全区域。'),
			field('设备访问路由器', inputSel, '进入路由器本身的流量，例如打开管理页面。'),
			field('路由器访问外部', outputSel, '路由器自己发出的流量，例如解析域名、对时。'),
			field('数据转发', forwardSel, '经过路由器转发的流量，例如该区域内的设备互相通信。'),
			field('NAT 与 MTU', E('div', { style: 'display:grid;gap:8px' }, [
				E('label', { class: 'nm-check' }, [ masqCb, '启用地址伪装（MASQ / NAT）' ]),
				E('label', { class: 'nm-check' }, [ mtuCb, '修复大包导致的断网（MTU 修复）' ])
			]), '连接宽带的上网区域通常需要开启地址伪装；家庭/访客区域一般不需要。MTU 修复用于拨号或某些线路打不开部分网站的情况。'),
			field('访问互联网', E('label', { class: 'nm-check' }, [ allowWanCb, '允许这个区域的设备上网（转发到上网区域）' ]), 'wan 区域本身不受此开关影响。'),
			detailsEl('技术说明', [
				E('p', { style: 'margin:0' }, '界面文字与配置取值的对应：允许 = ACCEPT，拒绝 = REJECT，丢弃 = DROP；地址伪装 = masq；MTU 修复 = mtu_fix；访问互联网 = allow_wan（创建到 wan 的转发）。')
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode);
					let nets = netBoxes.filter(x => x.cb.checked).map(x => x.name).join(',');
					this.startBusy('保存安全区域');
					try {
						let res = await callSaveFirewallZone(existing?.section || '', this.data.revision, nameInput.value.trim(), nets, inputSel.value, outputSel.value, forwardSel.value, masqCb.checked ? '1' : '0', mtuCb.checked ? '1' : '0', allowWanCb.checked ? '1' : '0');
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存安全区域失败'); ui.showModal(existing ? '编辑安全区域' : '新建安全区域', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并确认')
			])
		]);
		ui.showModal(existing ? '编辑安全区域' : '新建安全区域', body);
	},

	deleteZone: function(z) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除安全区域 ${z.name} 吗？区域仍被网络或转发规则使用时会被拒绝。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除安全区域');
					try {
						let res = await callDeleteFirewallZone(z.section, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除安全区域失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除区域')
			])
		]);
		ui.showModal('删除安全区域', body);
	},

	openRedirectDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', placeholder: '例如 远程桌面' });
		const protoSel = E('select', { class: 'cbi-input-select' }, [
			[ 'tcp', 'TCP' ], [ 'udp', 'UDP' ], [ 'both', 'TCP + UDP' ]
		].map(x => optionEl(x[0], x[1], x[0] === (existing?.proto === 'tcp udp' ? 'both' : existing?.proto || 'tcp'))));
		const extInput = E('input', { type: 'text', value: existing?.src_dport || '', placeholder: '例如 3389 或 8000-8010' });
		const ipInput = E('input', { type: 'text', value: existing?.dest_ip || '', placeholder: '例如 192.168.105.20', spellcheck: 'false', autocomplete: 'off' });
		const portInput = E('input', { type: 'text', value: existing?.dest_port || '', placeholder: '留空则与外网端口相同' });
		const enabledCb = E('input', { type: 'checkbox', checked: existing ? (existing.enabled ? 'checked' : null) : 'checked' });
		const devices = collectDevices(this.data);
		const picker = E('select', { class: 'cbi-input-select' }, [
			optionEl('', '手动输入 IP 地址', !devices.some(d => d.ip === existing?.dest_ip)),
			...devices.map(d => optionEl(d.ip, `${d.name || '未命名设备'} · ${d.ip}${d.reserved ? ' · 已固定' : ''}`, d.ip === existing?.dest_ip))
		]);
		picker.addEventListener('change', () => { if (picker.value) ipInput.value = picker.value; });
		const presets = [
			{ key: 'ssh', label: '远程管理（SSH）', name: 'SSH 远程管理', proto: 'tcp', port: '22' },
			{ key: 'rdp', label: '远程桌面（RDP）', name: '远程桌面', proto: 'tcp', port: '3389' },
			{ key: 'http', label: '网页服务（HTTP）', name: '网页服务', proto: 'tcp', port: '80' },
			{ key: 'https', label: '加密网页（HTTPS）', name: '加密网页服务', proto: 'tcp', port: '443' }
		];
		const presetRow = E('div', { class: 'nm-quick-row', style: 'margin-top:0' }, presets.map(p => E('button', {
			type: 'button', class: 'btn cbi-button cbi-button-neutral',
			click: () => { nameInput.value = p.name; protoSel.value = p.proto; extInput.value = p.port; }
		}, p.label)));
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '把互联网上的某个端口转发到家里的一台设备。例如在外网访问家里的远程桌面或 NAS。'),
			E('div', { class: 'nm-impact' }, '影响：保存后需要确认，未确认会自动回滚。目标设备建议先设置固定 IP；只开放指定端口，比 DMZ 更安全。'),
			field('常用服务（快速填充）', presetRow, '选择后可以继续修改端口和目标设备。'),
			field('规则名称', nameInput, '便于识别的名称，例如“远程桌面”。'),
			field('协议', protoSel, 'TCP、UDP，或两者同时开放。'),
			field('外网端口', extInput, '在互联网上访问的端口，1–65535；可填单个端口或起止范围，如 8000-8010。'),
			field('目标设备', picker, '从已连接或已固定地址的设备中选择，也可以手动输入 IP。'),
			field('目标设备的 IP', ipInput, '必须位于家庭网络网段内，不能是路由器自身、网络地址或广播地址。'),
			field('内部端口', portInput, '设备实际监听的端口；留空表示与外网端口相同。'),
			field('状态', E('label', { class: 'nm-check' }, [ enabledCb, '启用这条规则' ])),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode);
					this.startBusy('保存端口转发');
					try {
						let res = await callSaveRedirect(existing?.section || '', this.data.revision, nameInput.value.trim(), protoSel.value, extInput.value.trim(), ipInput.value.trim(), portInput.value.trim(), enabledCb.checked ? '1' : '0');
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存端口转发失败'); ui.showModal(existing ? '编辑端口转发' : '添加端口转发', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并确认')
			])
		]);
		ui.showModal(existing ? '编辑端口转发' : '添加端口转发', body);
	},

	deleteRedirect: function(r) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除端口转发规则“${r.name || r.section}”吗？删除后这条外网访问会立即失效，需要确认后生效。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除端口转发');
					try {
						let res = await callDeleteRedirect(r.section, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除端口转发失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除端口转发')
			])
		]);
		ui.showModal('删除端口转发', body);
	},

	renderDnsTab: function(data, task) {
		const dns = data.dns || { mode: 'auto', servers: [], doh: { url: '', bootstrap: '' }, doh_available: false };
		const mode = dns.mode || 'auto';
		const dohAvailable = !!dns.doh_available;
		const modeBox = E('div', { class: 'nm-choice-grid' }, [
			choice('nm-dns-mode', 'auto', '自动（推荐）', '使用运营商或上游自动下发的 DNS，不需要填写。', mode === 'auto'),
			choice('nm-dns-mode', 'custom', '自定义 DNS', '改用指定的 DNS 服务器，例如 1.1.1.1 或 8.8.8.8。', mode === 'custom'),
			choice('nm-dns-mode', 'doh', '加密 DNS（DoH）', dohAvailable ? '通过 HTTPS 加密查询，减少域名被劫持或窥探的风险。' : '当前未安装 https-dns-proxy，暂不可用。', mode === 'doh', !dohAvailable)
		]);

		const serversInput = E('input', { type: 'text', value: (dns.servers || []).join(', '), placeholder: '例如 1.1.1.1, 8.8.8.8', spellcheck: 'false', autocomplete: 'off' });
		const customQuick = [ [ 'Cloudflare 1.1.1.1', '1.1.1.1' ], [ 'Google 8.8.8.8', '8.8.8.8' ], [ 'Quad9 9.9.9.9', '9.9.9.9' ] ];
		const customBox = E('div', {}, [
			field('DNS 服务器', E('div', {}, [
				serversInput,
				E('div', { class: 'nm-quick-row' }, customQuick.map(x => E('button', {
					type: 'button', class: 'btn cbi-button cbi-button-neutral',
					click: () => { serversInput.value = x[1]; }
				}, x[0])))
			]), '仅支持 IPv4；多个用逗号分隔。可以点下面的快捷按钮填入常用公共 DNS。')
		]);

		const providers = [
			{ key: 'cloudflare', label: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query', bootstrap: '1.1.1.1,1.0.0.1' },
			{ key: 'google', label: 'Google', url: 'https://dns.google/dns-query', bootstrap: '8.8.8.8,8.8.4.4' },
			{ key: 'quad9', label: 'Quad9', url: 'https://dns.quad9.net/dns-query', bootstrap: '9.9.9.9,149.112.112.112' },
			{ key: 'custom', label: '自定义', url: '', bootstrap: '' }
		];
		const currentUrl = dns.doh?.url || '';
		const matched = providers.find(p => p.key !== 'custom' && p.url === currentUrl);
		const providerKey = matched ? matched.key : (currentUrl ? 'custom' : 'cloudflare');
		const providerBox = E('div', { class: 'nm-choice-grid' }, providers.map(p => choice('nm-doh-provider', p.key, p.label, p.key === 'custom' ? '填写自己的 DoH 地址与引导 DNS。' : p.url, p.key === providerKey)));
		const urlInput = E('input', { type: 'text', value: currentUrl || 'https://cloudflare-dns.com/dns-query', spellcheck: 'false', autocomplete: 'off' });
		const bootstrapInput = E('input', { type: 'text', value: dns.doh?.bootstrap || '1.1.1.1,1.0.0.1', spellcheck: 'false', autocomplete: 'off' });
		const dohInfo = E('div', { class: 'nm-info-strip' }, '');
		const customDohBox = E('div', {}, [
			field('DoH 地址', urlInput, '必须是以 https:// 开头的 DoH 服务地址。'),
			field('引导 DNS', bootstrapInput, '用于解析 DoH 服务域名的普通 IPv4 DNS，多个用逗号分隔。')
		]);
		const dohBox = E('div', {}, [
			field('选择 DoH 服务商', providerBox, '常用服务商已预填地址；熟悉配置时可选“自定义”。'),
			dohInfo,
			customDohBox
		]);

		const syncProvider = () => {
			const pickedInput = providerBox.querySelector('input:checked');
			const picked = pickedInput ? pickedInput.value : 'cloudflare';
			const p = providers.find(x => x.key === picked) || providers[0];
			customDohBox.style.display = picked === 'custom' ? '' : 'none';
			if (picked !== 'custom') {
				urlInput.value = p.url;
				bootstrapInput.value = p.bootstrap;
			}
			dohInfo.textContent = picked === 'custom' ? '自定义：请填写下面的 DoH 地址与引导 DNS。' : `${p.label}：${p.url}（引导 DNS ${p.bootstrap}）`;
		};
		providerBox.addEventListener('change', syncProvider);
		syncProvider();

		const syncMode = () => {
			const picked = modeBox.querySelector('input:checked');
			const m = picked ? picked.value : 'auto';
			customBox.style.display = m === 'custom' ? '' : 'none';
			dohBox.style.display = m === 'doh' ? '' : 'none';
		};
		modeBox.addEventListener('change', syncMode);
		syncMode();

		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const form = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '选择路由器解析网站域名的方式。它只影响路由器向上游查询域名时使用哪个 DNS；设备通过 DHCP 拿到的 DNS 默认仍是路由器本身。'),
			E('div', { class: 'nm-impact' }, '影响：切换 DNS 可能让域名解析短暂中断；DoH 需要设备已安装 https-dns-proxy。保存后请在倒计时内确认，否则自动恢复。'),
			!dohAvailable ? E('div', { class: 'nm-warning' }, '当前未安装 https-dns-proxy，DoH 暂不可用；自动和自定义 DNS 仍可使用。') : null,
			field('解析方式', modeBox),
			customBox,
			dohBox,
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', {
					class: 'btn cbi-button-action important', disabled: task ? 'disabled' : null,
					click: async () => {
						hideDialogError(errorNode);
						const picked = modeBox.querySelector('input:checked');
						const m = picked ? picked.value : 'auto';
						this.loading = true;
						try {
							let res = await callSaveDns(this.data.revision, m, serversInput.value.trim(), urlInput.value.trim(), bootstrapInput.value.trim());
							this.loading = false;
							if (!res || res.ok !== true) { showDialogError(errorNode, res?.error || '保存 DNS 设置失败'); return; }
							this.error = ''; this.notice = ''; this.timedOut = false; await this.refresh();
						} catch (e) { this.loading = false; showDialogError(errorNode, e.message || String(e)); }
					}
				}, '保存并确认')
			])
		]);

		const currentText = mode === 'custom'
			? `自定义 DNS：${(dns.servers || []).join('、') || '未设置'}`
			: mode === 'doh'
				? `加密 DNS（DoH）：${dns.doh?.url || '—'}`
				: '自动（由运营商或上游提供）';
		const kv = [
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '当前解析方式'), E('div', { class: 'v' }, currentText) ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '下发给设备的 DNS'), E('div', { class: 'v' }, '由路由器（DHCP）自动下发') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DoH 组件'), E('div', { class: 'v' }, dohAvailable ? 'https-dns-proxy 已安装' : '未安装（需先从软件源安装）') ])
		];

		return [
			E('div', { class: 'nm-tab-intro' }, [
				E('div', {}, [
					E('h3', {}, 'DNS 解析'),
					E('p', {}, '路由器用什么服务把网站域名翻译成 IP 地址。大多数家庭保持“自动”即可；如果运营商 DNS 不稳定、想过滤广告或担心域名被劫持，可以换用自定义或加密 DNS。')
				])
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '当前 DNS'),
						E('div', { class: 'nm-muted' }, '来自当前运行的配置；修改后这里会更新。')
					])
				]),
				E('div', { class: 'nm-grid2' }, kv)
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [
						E('h3', {}, '修改解析方式'),
						E('div', { class: 'nm-muted' }, '自动、自定义或加密 DNS 三选一；只有选中的方式会生效。')
					])
				]),
				form
			])
		];
	},

	renderBridges: function(bridges, task) {
		if (!bridges.length)
			return E('p', { class: 'nm-muted' }, '还没有网桥。家庭网络通常使用默认的 br-lan。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '网桥'), E('th', {}, '包含的网口'), E('th', {}, '其他接入'), E('th', {}, '供哪些网络使用'), E('th', {}, '操作')
			])),
			E('tbody', {}, bridges.map(b => {
				const others = (b.runtime_members || []).filter(m => !(b.ports || []).includes(m));
				return E('tr', {}, [
					E('td', {}, [ E('strong', {}, b.name), E('div', { class: 'nm-sub' }, `防环保护（STP）：${b.stp ? '开启' : '关闭'}`) ]),
					E('td', {}, (b.ports || []).join('、') || '—'),
					E('td', {}, others.join('、') || '—'),
					E('td', {}, (b.used_by || []).join('、') || E('span', { class: 'nm-muted' }, '暂未使用')),
					E('td', {}, E('div', { class: 'nm-actions' }, [
						E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openBridgeDialog(b) }, '编辑'),
						E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteBridge(b) }, '删除')
					]))
				]);
			}))
		]));
	},

	renderVlans: function(vlans, task) {
		if (!vlans.length)
			return E('p', { class: 'nm-muted' }, '还没有 VLAN 子接口。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [ E('th', {}, 'VLAN 设备'), E('th', {}, '底层网口'), E('th', {}, 'VLAN ID'), E('th', {}, '供哪些网络使用'), E('th', {}, '操作') ])),
			E('tbody', {}, vlans.map(v => E('tr', {}, [
				E('td', {}, E('strong', {}, v.name)),
				E('td', {}, v.ifname || '—'),
				E('td', {}, String(v.vid ?? '—')),
				E('td', {}, (v.used_by || []).join('、') || E('span', { class: 'nm-muted' }, '暂未使用')),
				E('td', {}, E('div', { class: 'nm-actions' }, [
					E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openVlanDialog(v) }, '编辑'),
					E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteVlan(v) }, '删除')
				]))
			])))
		]));
	},

	openPortRoleDialog: function(port) {
		const currentRole = port.role === 'other' ? 'unassigned' : (port.role || 'unassigned');
		const roleBox = E('div', { class: 'nm-choice-grid' }, [
			choice('nm-port-role', 'lan', '作为家庭网络口（LAN）', '接到家庭网络：设备可以直接访问路由器和其他家庭设备。', currentRole === 'lan'),
			choice('nm-port-role', 'wan', '作为上网口（WAN）', '从家庭网络移出，并新建一条自动获取地址（DHCP）的上网线路。', currentRole === 'wan'),
			choice('nm-port-role', 'unassigned', '闲置不用（未分配）', '从网桥释放；如果它被自动创建的上网接口使用，也会一并删除。', currentRole === 'unassigned')
		]);
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `端口 ${port.name} 现在用于：${roleName(port.role)}${port.owner ? '（归属 ' + port.owner + '）' : ''}。`),
			E('div', { class: 'nm-impact' }, '影响：切换会立刻中断该端口上的连接，保存后请在倒计时内确认。以下情况会被拒绝：端口被普通接口直接占用，或它是网桥的最后一个端口。'),
			field('端口用途', roleBox),
			detailsEl('技术细节', [
				E('p', { style: 'margin:0' }, `当前状态：链路 ${linkState(port)}；协商速率 ${speedLabel(port.speed)}；所属网络 ${port.owner || '—'}；网桥 ${port.bridge || '—'}。设为 WAN 时会创建 nmw_${port.name}（自动获取地址、归属上网区域、优先级数值 30）。`)
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode); this.startBusy('更改端口用途');
					try {
						const picked = roleBox.querySelector('input:checked');
						const role = picked ? picked.value : 'unassigned';
						let res = await callSavePortRole(port.name, this.data.revision, role);
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '设置端口用途失败'); ui.showModal(`端口用途 · ${port.name}`, body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并确认')
			])
		]);
		ui.showModal(`端口用途 · ${port.name}`, body);
	},

	openVlanDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', placeholder: '例如 lan6.20', disabled: existing ? 'disabled' : null });
		const physical = (this.data.ports || []).filter(p => !p.internal);
		const portSel = E('select', { class: 'cbi-input-select' }, physical.map(p => optionEl(p.name, `${p.name} · ${p.bridge ? '已在网桥 ' + p.bridge : p.owner ? '已被 ' + p.owner + ' 使用' : '可用'}`, p.name === existing?.ifname)));
		if (existing) portSel.value = existing.ifname;
		const vidInput = E('input', { type: 'text', value: existing ? String(existing.vid ?? '') : '', placeholder: '1–4094' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '把一个物理网口拆成带 802.1Q 标签的虚拟网口。常见于连接交换机、光猫 IPTV 或企业网络；普通家庭网络不需要。'),
			E('div', { class: 'nm-impact' }, '影响：底层网口必须先从网桥或接口释放，创建后才能分配给额外网段。保存后请在倒计时内确认，否则自动恢复。'),
			field('VLAN 设备名称', nameInput, '内部标识，创建后不可改，例如 lan6.20。'),
			field('底层物理网口', portSel, '选择要拆分的网口；建议先在“网口用途”里把它设为未分配。'),
			field('VLAN ID', vidInput, '1–4094；需要和对端交换机或光猫的 VLAN 号一致。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode); this.startBusy('保存 VLAN 子接口');
					try {
						let res = await callSaveVlan(existing?.section || '', this.data.revision, nameInput.value.trim(), portSel.value, vidInput.value.trim());
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存 VLAN 失败'); ui.showModal(existing ? '编辑 VLAN 子接口' : '新建 VLAN 子接口', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并确认')
			])
		]);
		ui.showModal(existing ? '编辑 VLAN 子接口' : '新建 VLAN 子接口', body);
	},

	deleteVlan: function(v) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除 VLAN 子接口 ${v.name}（网口 ${v.ifname} / VLAN ${v.vid}）吗？仍被网络使用时会被拒绝。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除 VLAN 子接口');
					try {
						let res = await callDeleteVlan(v.section, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除 VLAN 失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除 VLAN')
			])
		]);
		ui.showModal('删除 VLAN 子接口', body);
	},

	startBusy: function(label) {
		this.loading = true;
		ui.showModal(label, [ E('p', { class: 'spinner' }, '正在应用并验证网络状态…') ]);
	},

	stopBusy: function() {
		this.loading = false;
		ui.hideModal();
	},

	refresh: async function() {
		if (this.refreshing || this.loading)
			return;

		this.refreshing = true;
		try {
			this.data = await this.fetchData();
			if (this.timedOut && !this.data.task) {
				this.timedOut = false;
				this.notice = '确认超时，网络配置已自动回滚到修改前状态。';
				this.error = '';
			}
			this.paint();
		}
		catch (e) {
			this.error = e.message || String(e);
			this.paint();
		}
		finally {
			this.refreshing = false;
		}
	},

	openBridgeDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', placeholder: '例如 br-extra', disabled: existing ? 'disabled' : null });
		const stpCb = E('input', { type: 'checkbox', checked: existing?.stp ? 'checked' : null });
		const br = existing || null;
		const ports = (this.data.ports || []).filter(p => !p.internal);
		const portBoxes = [];
		const portGrid = E('div', { class: 'nm-port-grid' }, ports.map(p => {
			const checked = br != null && (br.ports || []).includes(p.name);
			const usedOther = p.bridge && (!br || p.bridge !== br.name);
			const usedInterface = p.owner && (!br || p.owner !== (br.used_by || [])[0]) && !p.bridge;
			const disabled = usedOther || (usedInterface && !checked);
			const cb = E('input', { type: 'checkbox', checked: checked ? 'checked' : null, disabled: disabled ? 'disabled' : null, value: p.name });
			if (checked && !disabled) cb.checked = true;
			portBoxes.push(cb);
			return E('label', { class: disabled ? 'disabled' : null, title: usedOther ? `已在网桥 ${p.bridge}` : usedInterface ? `已被 ${p.owner} 使用` : '' }, [
				cb,
				`${p.name} · ${p.bridge ? '网桥 ' + p.bridge : p.owner ? p.owner : '空闲'}`
			]);
		}));
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '网桥把多个网口（以及无线）合并成一个网络。新建的网桥需要再到“家庭网络 → 新增额外网段”里被选中，才会真正承载一个网络。'),
			E('div', { class: 'nm-impact' }, '影响：把正在使用的网口移出、或删除仍被网络使用的网桥会让连接中断，这类操作会被拒绝或需要确认。保存后请在倒计时内确认。'),
			field('网桥名称', nameInput, '内部标识，创建后不可改；建议用 br- 开头，例如 br-extra。'),
			field('包含哪些网口', portGrid, '只能选择空闲的网口；已被其他网桥或接口使用的网口需要先释放。'),
			field('防环保护（STP）', E('label', { class: 'nm-check' }, [ stpCb, '启用生成树协议' ]), '家庭网络一般保持关闭；只有在网口接成环路（例如多个交换机组网）时才需要开启。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						let chosen = portBoxes.filter(c => c.checked).map(c => c.value);
						this.startBusy('保存网桥配置');
						try {
							let res = await callSaveBridge(existing?.section || '', this.data.revision, nameInput.value.trim(), chosen.join(','), stpCb.checked ? '1' : '0');
							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '保存网桥失败');
								ui.showModal(existing ? '编辑网桥' : '新建网桥', body);
								return;
							}
							this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false;
							await this.refresh();
						}
						catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
					}
				}, '保存并确认')
			])
		]);
		ui.showModal(existing ? '编辑网桥' : '新建网桥', body);
	},

	deleteBridge: function(b) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除网桥 ${b.name} 吗？${(b.used_by || []).length ? '它仍被网络使用，需要先解除绑定。' : '删除后其包含的网口会被释放。'}`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除网桥');
					try {
						let res = await callDeleteBridge(b.section, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除网桥失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除网桥')
			])
		]);
		ui.showModal('删除网桥', body);
	},

	openLocalNetworkDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', placeholder: '例如 net2', disabled: existing ? 'disabled' : null });
		const deviceObjs = [];
		for (const b of (this.data.bridges || [])) deviceObjs.push({ name: b.name, used: (b.used_by || []).length > 0, label: `${b.name} · 网桥` });
		for (const v of (this.data.vlans || [])) deviceObjs.push({ name: v.name, used: (v.used_by || []).length > 0, label: `${v.name} · VLAN ${v.vid}（网口 ${v.ifname}）` });
		let defaultDev = existing?.device || (deviceObjs.find(d => !d.used)?.name) || deviceObjs[0]?.name || '';
		const deviceSel = E('select', { class: 'cbi-input-select' }, deviceObjs.map(d => optionEl(d.name, d.label + (d.used && d.name !== existing?.device ? '（已在使用）' : ''), d.name === defaultDev)));
		if (existing?.device) deviceSel.value = existing.device;
		const ipInput = E('input', { type: 'text', value: existing?.ipaddr || '', placeholder: '例如 192.168.120.1/24', spellcheck: 'false', autocomplete: 'off' });
		const startInput = E('input', { type: 'text', value: existing?.dhcp?.start_addr || '', placeholder: '例如 192.168.120.100', spellcheck: 'false', autocomplete: 'off' });
		const endInput = E('input', { type: 'text', value: existing?.dhcp?.end_addr || '', placeholder: '例如 192.168.120.199', spellcheck: 'false', autocomplete: 'off' });
		let leaseOptions = LEASE_OPTIONS.slice();
		const leaseValue = existing?.dhcp?.leasetime || '12h';
		if (!leaseOptions.some(x => x[0] === leaseValue)) leaseOptions.push([ leaseValue, leaseValue ]);
		const leaseSel = E('select', { class: 'cbi-input-select' }, leaseOptions.map(x => optionEl(x[0], x[1], x[0] === leaseValue)));
		const dhcpCb = E('input', { type: 'checkbox', checked: existing ? (existing.dhcp && existing.dhcp.enabled === false ? null : 'checked') : 'checked' });
		const dnsInput = E('input', { type: 'text', value: (existing?.dhcp?.dns || []).join(', ') });
		const zoneOpts = [ optionEl('', '不加入安全区域', (existing?.zone || '') === '') ];
		for (const z of (this.data.zones || [])) zoneOpts.push(optionEl(z.name, z.name === 'lan' ? '家庭网络区域（lan）' : z.name === 'wan' ? '上网区域（wan）' : z.name, z.name === (existing?.zone || '')));
		const zoneSel = E('select', { class: 'cbi-input-select' }, zoneOpts);
		if (!existing && (this.data.zones || []).some(z => z.name === 'lan')) zoneSel.value = 'lan';
		const poolHint = E('div', { class: 'nm-info-strip' }, '');
		let poolTouched = false;
		const updateHint = (applySuggestion) => {
			const sug = suggestDhcpPool(ipInput.value.trim());
			if (applySuggestion && sug && !poolTouched) {
				startInput.value = sug.start;
				endInput.value = sug.end;
			}
			if (!ipInput.value.trim())
				poolHint.textContent = '先填写路由器 IPv4 地址，系统会自动给出建议的设备地址范围。';
			else if (startInput.value && endInput.value)
				poolHint.textContent = `设备可获得的地址范围：${startInput.value} – ${endInput.value}（可在“更多选项”里修改）`;
			else
				poolHint.textContent = '请输入 DHCP 地址范围，或修改上面的路由器地址自动生成。';
		};
		ipInput.addEventListener('input', () => updateHint(true));
		startInput.addEventListener('input', () => { poolTouched = true; updateHint(false); });
		endInput.addEventListener('input', () => { poolTouched = true; updateHint(false); });
		updateHint(false);
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, existing ? `修改额外网段 ${existing.name} 的地址和分配方式。` : '额外网段是独立的家庭网络，适合访客、IoT 或测试设备。它需要一个网桥或 VLAN 作为二层设备。'),
			E('div', { class: 'nm-impact' }, '影响：保存后需要确认。新网段不会自动套用访客隔离策略；请在“安全区域”里选择已有区域，或稍后在“安全与转发”里新建区域。'),
			field('网络名称', nameInput, '内部标识，创建后不可修改，例如 net2。'),
			field('使用的网桥 / VLAN 设备', deviceSel, '一个网桥或 VLAN 只能给一个网络使用。没有可用设备时，请先到“网口与网桥”新建网桥。'),
			field('路由器 IPv4 地址', ipInput, '格式 192.168.120.1/24；仅支持私有地址，前缀 8–29，且不能与现有网络重叠。'),
			poolHint,
			detailsEl('更多选项（地址池、租期、DHCP、DNS、安全区域）', [
				field('DHCP 起始地址', startInput, '地址池的第一个地址；需位于子网内，且不能包含路由器地址。'),
				field('DHCP 结束地址', endInput, '地址池的最后一个地址；最多 4096 个地址。'),
				field('地址租期', leaseSel, '设备多久续租一次地址，一般保持默认。'),
				field('DHCP 服务器', E('label', { class: 'nm-check' }, [ dhcpCb, '为该网络自动分配 IPv4 地址' ]), '关闭后，连接这个网络的设备需要手动设置 IP。'),
				field('下发的 DNS', dnsInput, '留空表示使用路由器自身；多个用逗号分隔，仅 IPv4。'),
				field('安全区域', zoneSel, '决定这个网络能访问什么。选择“不加入”可能无法上网或访问路由器。')
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode);
					this.startBusy('保存额外网段');
					try {
						let res = await callSaveLocalNetwork(existing?.section || '', this.data.revision, nameInput.value.trim(), deviceSel.value, ipInput.value.trim(), startInput.value.trim(), endInput.value.trim(), leaseSel.value, dhcpCb.checked ? '1' : '0', dnsInput.value.trim(), true, zoneSel.value);
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存额外网段失败'); ui.showModal(existing ? '编辑额外网段' : '新增额外网段', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, existing ? '保存并确认' : '创建并确认')
			])
		]);
		ui.showModal(existing ? '编辑额外网段' : '新增额外网段', body);
	},

	deleteLocalNetwork: function(n) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除额外网段 ${n.name} 吗？会同时删除它的 DHCP 配置并移出安全区域；如果有 Wi‑Fi 仍绑定它，需要先在 Wi‑Fi 管理器里解除。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除额外网段');
					try {
						let res = await callDeleteLocalNetwork(n.name, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除额外网段失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除额外网段')
			])
		]);
		ui.showModal('删除额外网段', body);
	},

	openLanDialog: function(n) {
		const ipInput = E('input', { type: 'text', value: n.ipaddr || '', spellcheck: 'false', autocomplete: 'off' });
		const startInput = E('input', { type: 'text', value: n.dhcp?.start_addr || '', spellcheck: 'false', autocomplete: 'off' });
		const endInput = E('input', { type: 'text', value: n.dhcp?.end_addr || '', spellcheck: 'false', autocomplete: 'off' });
		const leaseValue = n.dhcp?.leasetime || '12h';
		let leases = LEASE_OPTIONS.slice();

		if (!leases.some(x => x[0] === leaseValue))
			leases.push([ leaseValue, leaseValue ]);

		const leaseSel = E('select', { class: 'cbi-input-select' }, leases.map(x => optionEl(x[0], x[1], x[0] === leaseValue)));
		const dhcpCb = E('input', { type: 'checkbox', checked: n.dhcp?.enabled !== false ? 'checked' : null });
		const dnsInput = E('input', { type: 'text', value: (n.dhcp?.dns || []).join(', '), spellcheck: 'false', autocomplete: 'off' });
		const poolHint = E('div', { class: 'nm-info-strip' }, '');
		let poolTouched = false;
		const updateHint = (applySuggestion) => {
			const sug = suggestDhcpPool(ipInput.value.trim());
			if (applySuggestion && sug && !poolTouched) {
				startInput.value = sug.start;
				endInput.value = sug.end;
			}
			poolHint.textContent = `设备可获得的地址范围：${startInput.value || '—'} – ${endInput.value || '—'}（可在“更多选项”里修改）`;
		};
		ipInput.addEventListener('input', () => updateHint(true));
		startInput.addEventListener('input', () => { poolTouched = true; updateHint(false); });
		endInput.addEventListener('input', () => { poolTouched = true; updateHint(false); });
		updateHint(false);
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '修改家庭网络的地址和给设备分配地址的方式。保存后网络会重新加载，已连接的设备可能短暂中断。'),
			E('div', { class: 'nm-impact' }, '影响：如果修改路由器地址，确认后旧地址会失效，请按提示用新地址重新登录 LuCI；未在倒计时内确认（即使期间重启设备）会自动恢复原配置。'),
			field('路由器地址', ipInput, '设备通过这个地址访问管理页面，例如 192.168.105.1/24。仅支持私有地址，前缀 8–29。'),
			poolHint,
			detailsEl('更多选项（地址池、租期、DHCP、DNS）', [
				field('DHCP 起始地址', startInput, '第一个可分配的地址；需位于子网内，且不能包含路由器地址。'),
				field('DHCP 结束地址', endInput, '最后一个可分配的地址；最多 4096 个地址。'),
				field('地址租期', leaseSel, '设备多久续租一次地址，一般保持默认。'),
				field('DHCP 服务器', E('label', { class: 'nm-check' }, [ dhcpCb, '为设备自动分配 IPv4 地址' ]), '关闭后新设备需要手动设置 IP；已有设备仍保留当前地址，IPv6 不受影响。'),
				field('下发的 DNS', dnsInput, '留空表示使用路由器自身；多个用逗号或空格分隔，仅 IPv4。'),
				E('div', { class: 'nm-subhead' }, '当前配置'),
				E('div', { class: 'nm-info-strip' }, `路由器地址 ${n.ipaddr || '—'}，租期 ${leaseText(leaseValue)}。这里只修改家庭网络，不会改动 Wi‑Fi、上网线路或安全区域。`)
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('应用家庭网络配置');
						try {
							let res = await callUpdateLan(this.data.revision, ipInput.value.trim(), startInput.value.trim(), endInput.value.trim(), leaseSel.value, dhcpCb.checked ? '1' : '0', dnsInput.value.trim(), true);

							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '应用失败，请检查配置');
								ui.showModal('修改家庭网络', body);
								return;
							}

							this.stopBusy();
							this.notice = '';
							this.error = '';
							this.timedOut = false;
							await this.refresh();
						}
						catch (e) {
							this.stopBusy();
							this.error = e.message || String(e);
							await this.refresh();
						}
					}
				}, '保存并确认')
			])
		]);

		ui.showModal('修改家庭网络', body);
	},

	openReservationDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', spellcheck: 'false', autocomplete: 'off' });
		const macInput = E('input', { type: 'text', value: (existing?.macs || []).join(', '), spellcheck: 'false', autocomplete: 'off' });
		const ipInput = E('input', { type: 'text', value: existing?.ip || '', spellcheck: 'false', autocomplete: 'off' });
		const devices = collectDevices(this.data);
		const picker = E('select', { class: 'cbi-input-select' }, [
			optionEl('', '手动填写设备信息', true),
			...devices.map(d => optionEl(d.ip, `${d.name || '未命名设备'} · ${d.ip}${d.mac ? ' · ' + d.mac : ''}${d.reserved ? ' · 已固定' : ''}`, false))
		]);
		picker.addEventListener('change', () => {
			const d = devices.find(x => x.ip === picker.value);
			if (!d) return;
			if (d.name) nameInput.value = d.name;
			if (d.mac) macInput.value = d.mac;
			ipInput.value = d.ip;
		});
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '固定地址会让 DHCP 每次都把同一个 IP 分配给这台设备。适合需要端口转发、做服务器或希望地址稳定的设备。'),
			E('div', { class: 'nm-impact' }, '影响：设备重新连接或续租后才生效；保存后需要确认，未确认会自动回滚。'),
			field('选择设备（可选）', picker, '从当前在线的设备里选择会自动填入名称、MAC 和 IP；也可以手动填写。'),
			field('设备名称（可选）', nameInput, '设备名称或主机名，最多 63 个字符。'),
			field('MAC 地址', macInput, '格式 aa:bb:cc:dd:ee:ff；多个 MAC 用逗号分隔。'),
			field('固定 IP 地址', ipInput, '必须位于家庭网络网段内，且不能是路由器地址、网络地址或广播地址。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('保存固定地址');
						try {
							let res = await callSaveReservation(existing?.section || '', this.data.revision, nameInput.value.trim(), macInput.value.trim(), ipInput.value.trim());
							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '保存固定地址失败');
								ui.showModal(existing ? '修改固定地址' : '添加固定地址', body);
								return;
							}
							this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false;
							await this.refresh();
						}
						catch (e) {
							this.stopBusy();
							this.error = e.message || String(e);
							await this.refresh();
						}
					}
				}, '保存并确认')
			])
		]);
		ui.showModal(existing ? '修改固定地址' : '添加固定地址', body);
	},

	deleteReservation: function(item) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除固定地址吗？${item.name ? item.name + ' · ' : ''}${item.ip || ''}（${(item.macs || []).join(', ')}）。删除后设备下次续租会回到自动分配。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-remove important',
					click: async () => {
						this.startBusy('删除固定地址');
						try {
							let res = await callDeleteReservation(item.section, this.data.revision);
							if (!res || res.ok !== true) {
								this.stopBusy();
								this.error = res?.error || '删除固定地址失败';
								await this.refresh();
								return;
							}
							this.stopBusy();
							this.notice = ''; this.error = ''; this.timedOut = false;
							await this.refresh();
						}
						catch (e) {
							this.stopBusy();
							this.error = e.message || String(e);
							await this.refresh();
						}
					}
				}, '删除固定地址')
			])
		]);
		ui.showModal('删除固定地址', body);
	},

	openWanPriorityDialog: function(w) {
		const current = w.metric != null ? Number(w.metric) : null;
		const initial = current === 10 ? 'primary' : current === 20 ? 'backup' : current == null ? 'auto' : 'custom';
		const metricInput = E('input', { type: 'text', value: w.metric != null ? String(w.metric) : '', placeholder: '1–65535' });
		const presetBox = E('div', { class: 'nm-choice-grid' }, [
			choice('nm-wan-priority', 'auto', '自动（推荐）', '不指定优先级，由系统默认决定；只有一条线路时保持这个即可。', initial === 'auto'),
			choice('nm-wan-priority', 'primary', '主线路（数值 10）', '优先使用这条线路。', initial === 'primary'),
			choice('nm-wan-priority', 'backup', '备用线路（数值 20）', '主线路不可用时，再自动改用这条线路。', initial === 'backup'),
			choice('nm-wan-priority', 'custom', '自定义数值', '填写 1–65535 的数值，越小越优先。', initial === 'custom')
		]);
		const sync = () => {
			const picked = (presetBox.querySelector('input:checked') || {}).value || 'auto';
			if (picked === 'primary') metricInput.value = '10';
			else if (picked === 'backup') metricInput.value = '20';
			else if (picked === 'auto') metricInput.value = '';
			metricInput.disabled = picked !== 'custom';
		};
		presetBox.addEventListener('change', sync);
		sync();
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '有多条上网线路时，用优先级决定平时走哪一条。数字越小越优先：例如主线路 10、备用线路 20。'),
			E('div', { class: 'nm-impact' }, '影响：保存后默认出口顺序会变化，正在使用这条线路的连接可能短暂中断；保存后请在倒计时内确认，未确认会自动回滚。这里不实现按应用分流或负载均衡。'),
			E('div', { class: 'nm-info-strip' }, `线路 ${w.name} · ${protocolName(w.proto)} · 当前优先级：${w.metric != null ? '数值 ' + w.metric : '自动'}`),
			field('这条线路的优先级', presetBox),
			field('优先级数值（1–65535）', metricInput, '主线路建议 10，备用线路建议 20；数值更小的优先。选择“自动”时留空表示不设置。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						const picked = (presetBox.querySelector('input:checked') || {}).value || 'auto';
						const value = picked === 'auto' ? '' : metricInput.value.trim();
						this.startBusy('保存线路优先级');
						try {
							let res = await callSaveWanMetric(w.name, this.data.revision, value);
							if (!res || res.ok !== true) {
								this.stopBusy(); showDialogError(errorNode, res?.error || '保存线路优先级失败');
								ui.showModal(`线路优先级 · ${w.name}`, body); return;
							}
							this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
						} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
					}
				}, '保存并确认')
			])
		]);
		ui.showModal(`线路优先级 · ${w.name}`, body);
	},

	openWanDialog: function(w) {
		const protoSel = E('select', { class: 'cbi-input-select' }, [
			optionEl('dhcp', '自动获取（DHCP，推荐）', w.proto === 'dhcp'),
			optionEl('static', '固定 IP（静态地址）', w.proto === 'static'),
			optionEl('pppoe', '宽带拨号（PPPoE）', w.proto === 'pppoe')
		]);
		const ipInput = E('input', { type: 'text', value: w.config_ipaddr || '', spellcheck: 'false', autocomplete: 'off' });
		const gwInput = E('input', { type: 'text', value: w.config_gateway || '', spellcheck: 'false', autocomplete: 'off' });
		const dnsInput = E('input', { type: 'text', value: (w.config_dns || []).join(', '), spellcheck: 'false', autocomplete: 'off' });
		const userInput = E('input', { type: 'text', value: w.username || '', spellcheck: 'false', autocomplete: 'off' });
		const passInput = E('input', {
			type: 'password', value: '', autocomplete: 'new-password',
			placeholder: w.has_password ? '留空保持当前密码' : '请输入宽带密码'
		});
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const staticBox = E('div', {}, [
			field('WAN IPv4 地址', ipInput, '格式例如 203.0.113.2/24；仅 IPv4，前缀 1–30。'),
			field('网关', gwInput, '运营商提供的默认网关，必须和 WAN 地址在同一子网。'),
			field('DNS 服务器', dnsInput, '可选；多个用逗号分隔，仅 IPv4，例如 1.1.1.1, 8.8.8.8。')
		]);
		const pppoeBox = E('div', {}, [
			field('宽带账号', userInput, '运营商提供的宽带账号，通常形如 user@isp。'),
			field('宽带密码', passInput, w.has_password ? '已经保存过密码，不会显示；留空表示保持当前密码。' : '首次配置宽带拨号必须填写密码，保存后不会回显。')
		]);

		function syncFields() {
			staticBox.style.display = protoSel.value === 'static' ? '' : 'none';
			pppoeBox.style.display = protoSel.value === 'pppoe' ? '' : 'none';
		}

		protoSel.addEventListener('change', syncFields);
		syncFields();

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `修改${w.name === 'wan' ? '主上网线路' : '上网线路 ' + w.name}（接口 ${w.name}，${w.device || '未知设备'}）的连接方式。保存后网络会重新加载，当前上网可能短暂中断。`),
			E('div', { class: 'nm-impact' }, '影响：如果你正通过这条线路远程管理路由器，连接可能暂时中断；请在倒计时内确认，超时会自动恢复到修改前。'),
			field('上网方式', protoSel, '自动获取（DHCP）适合大多数家庭宽带；固定 IP 和宽带拨号需要运营商提供的参数。'),
			staticBox,
			pppoeBox,
			E('div', { class: 'nm-info-strip' }, `当前状态：${protocolName(w.proto)}，${w.up ? '已连接' : '未连接'}${w.has_password ? '，已保存宽带密码' : ''}。密码不会在页面或接口中返回。`),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('应用上网设置');
						try {
							const proto = protoSel.value;
							let res = await callUpdateWan(
								w.name, this.data.revision, proto,
								proto === 'static' ? ipInput.value.trim() : '',
								proto === 'static' ? gwInput.value.trim() : '',
								proto === 'static' ? dnsInput.value.trim() : '',
								proto === 'pppoe' ? userInput.value.trim() : '',
								proto === 'pppoe' ? passInput.value : ''
							);

							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '应用上网设置失败，请检查输入');
								ui.showModal('修改上网设置', body);
								return;
							}

							this.stopBusy();
							this.notice = '';
							this.error = '';
							this.timedOut = false;
							await this.refresh();
						}
						catch (e) {
							this.stopBusy();
							this.error = e.message || String(e);
							await this.refresh();
						}
					}
				}, '保存并确认')
			])
		]);

		ui.showModal('修改上网设置', body);
	},

	confirmTask: async function(id) {
		this.startBusy('确认网络配置');
		try {
			let res = await callConfirm(id);

			if (!res || res.ok !== true) {
				this.stopBusy();
				this.error = res?.error || '确认失败';
				await this.refresh();
				return;
			}

			this.stopBusy();
			this.error = '';
			this.timedOut = false;
			this.notice = '配置已确认保留。';
			this.data.task = null;
			this.data.revision = res.revision;

			if (res.needs_final && res.new_host) {
				let target = window.location.protocol + '//' + res.new_host + window.location.pathname + window.location.search;

				this.notice = `配置已确认保留。LAN 地址已变更为 ${res.new_host}，即将跳转到新地址，请重新登录 LuCI。`;
				this.paint();
				window.setTimeout(() => { window.location.href = target; }, 2600);
			}
			else {
				this.paint();
				window.setTimeout(() => this.pollAfterConfirm(0), 1200);
			}
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
	},

	pollAfterConfirm: async function(attempt) {
		if (attempt > 14) {
			this.notice = '配置已确认保留，但后台仍在清理；请稍后点击“刷新”查看最终状态。';
			this.paint();
			return;
		}
		if (this.loading || this.refreshing) {
			window.setTimeout(() => this.pollAfterConfirm(attempt), 600);
			return;
		}
		await this.refresh();
		if (this.data && this.data.task)
			window.setTimeout(() => this.pollAfterConfirm(attempt + 1), 800);
	},

	rollbackTask: async function(id) {
		this.startBusy('回滚网络配置');
		try {
			let res = await callRollback(id);

			if (!res || res.ok !== true) {
				this.stopBusy();
				this.error = res?.error || '回滚失败';
				await this.refresh();
				return;
			}

			this.stopBusy();
			this.timedOut = false;
			this.error = '';
			this.notice = '网络配置已回滚到修改前状态。';
			await this.refresh();
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
	},

	tick: function() {
		if (!this.root || !this.root.isConnected)
			return;

		const el = this.root.querySelector('.nm-countdown');

		if (!el)
			return;

		const task = this.data?.task;
		const anchor = this.taskAnchor;

		if (!task || !anchor || anchor.id !== task.id)
			return;

		const remain = Math.max(0, anchor.remaining - Math.floor((Date.now() - anchor.at) / 1000));
		el.textContent = String(remain);

		if (remain === 0 && !this.refreshing && !this.loading) {
			this.timedOut = true;
			this.refresh();
		}
	},

	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
