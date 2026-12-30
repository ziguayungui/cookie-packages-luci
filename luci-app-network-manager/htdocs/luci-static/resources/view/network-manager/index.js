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
	'.nm-page .nm-tabs{display:flex;gap:2px;overflow-x:auto;border-bottom:1px solid rgba(127,127,127,.22);margin:14px 0 18px}',
	'.nm-page .nm-tab{appearance:none;border:0;border-bottom:3px solid transparent;background:transparent;color:inherit;padding:10px 18px;font:inherit;font-weight:600;white-space:nowrap;cursor:pointer;opacity:.68}',
	'.nm-page .nm-tab:hover{opacity:1;background:rgba(127,127,127,.06)}',
	'.nm-page .nm-tab.active{opacity:1;border-bottom-color:#2563eb;color:#2563eb}',
	'.nm-page .nm-tab:disabled{opacity:.35;cursor:not-allowed}',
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
	'.nm-page .nm-home-action{appearance:none;border:1px solid rgba(127,127,127,.22);border-radius:8px;background:rgba(127,127,127,.04);color:inherit;text-align:left;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:3px;font:inherit}',
	'.nm-page .nm-home-action:hover{border-color:#3b82f6;background:rgba(59,130,246,.06)}',
	'.nm-page .nm-home-action strong{font-size:14px}',
	'.nm-page .nm-home-action span{font-size:12px;opacity:.68}',
	'.nm-page .nm-home-action:disabled{opacity:.5;cursor:not-allowed}',
	'.nm-page .nm-home-advanced{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;border:1px dashed rgba(127,127,127,.35);border-radius:12px;padding:16px 18px;margin:18px 0;background:rgba(127,127,127,.035)}',
	'.nm-page .nm-home-advanced-title{font-size:17px;font-weight:700;margin-bottom:3px}',
	'.nm-page .nm-advanced-banner{border:1px solid rgba(59,130,246,.18);border-radius:8px;padding:10px 13px;margin-bottom:14px;background:rgba(59,130,246,.06);font-size:13px;line-height:1.5}',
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
	'@media(max-width:720px){.nm-page .nm-summary{grid-template-columns:1fr}.nm-modal .nm-field{grid-template-columns:1fr;gap:5px}.nm-modal .nm-field-label{padding-top:0}.nm-modal .nm-modal-actions{flex-direction:column-reverse}.nm-modal .nm-modal-actions .btn{width:100%;min-height:38px}}'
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

	goAdvanced: function(tab) {
		this.viewMode = 'advanced';
		this.activeTab = tab || 'local';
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
						E('div', {}, [ E('span', {}, '地址预留'), E('strong', {}, `${reservations.length} 个`) ])
					]),
					E('div', { class: 'nm-actions' }, [
						lan.editable ? E('button', {
							class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
							click: () => this.openLanDialog(lan)
						}, '修改家庭网络') : null,
						E('button', {
							class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
							click: () => this.openReservationDialog(null)
						}, '添加地址预留')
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
						click: () => this.goAdvanced('firewall')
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
					E('div', { class: 'nm-muted' }, '网桥、端口、VLAN、防火墙区域、DNS/DoH、多 WAN 优先级等专业配置')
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
				E('style', { type: 'text/css' }, STYLE),
				E('div', { class: 'nm-head' }, [
					E('div', {}, E('h2', {}, 'Network Manager')),
					E('button', { class: 'btn cbi-button cbi-button-action', click: () => this.refresh() }, '刷新')
				]),
				E('div', { class: 'alert-message error' }, data.error || '无法读取网络概览')
			];
		}

		const networks = data.networks || [];
		const wan = data.wan || [];
		const ports = (data.ports || []).filter(p => !p.internal);
		const bridges = data.bridges || [];
		const tab = this.activeTab || 'local';
		let tabContent;

		if (tab === 'wan')
			tabContent = [
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, 'WAN 上网'), E('div', { class: 'nm-muted' }, '支持 DHCP / 静态 IPv4 / PPPoE；wan6 目前只读。') ])
					]),
					this.renderWan(wan, task)
				]),
				E('div', { class: 'nm-note' }, '如需 IPv6、RA/DHCPv6 或 DNS/DoH 设置，请使用对应的标签页。')
			];
		else if (tab === 'ports')
			tabContent = [
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, '网桥'), E('div', { class: 'nm-muted' }, '给本地网络提供二层设备；端口必须未被 WAN 接口占用。') ]),
						E('button', {
							class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
							click: () => this.openBridgeDialog(null)
						}, '新建网桥')
					]),
					this.renderBridges(bridges, task)
				]),
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, '物理端口'), E('div', { class: 'nm-muted' }, '来自 netifd 的真实 link、速率、所属接口和网桥。') ])
					]),
					this.renderPorts(ports, task)
				]),
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, 'VLAN 子接口'), E('div', { class: 'nm-muted' }, '在未分配的物理端口上创建 802.1Q VLAN 设备，之后可在“新建本地网络”中选择它。') ]),
						E('button', { class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null, click: () => this.openVlanDialog(null) }, '新建 VLAN')
					]),
					this.renderVlans(data.vlans || [], task)
				]),
				E('div', { class: 'nm-note' }, '端口角色可把端口接入主 LAN 网桥、创建独立 DHCP WAN（nmw_<port>，metric 30），或释放为未分配；释放被普通接口占用的端口会被拒绝。')
			];
		else if (tab === 'ipv6')
			tabContent = this.renderIpv6Tab(data, task);
		else if (tab === 'firewall')
			tabContent = this.renderFirewallTab(data, task);
		else if (tab === 'dns')
			tabContent = this.renderDnsTab(data, task);
		else
			tabContent = [
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, '本地网络'), E('div', { class: 'nm-muted' }, '主网络可直接编辑；额外静态本地网络使用独立编辑入口。') ]),
						E('button', {
							class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
							click: () => this.openLocalNetworkDialog(null)
						}, '新建本地网络')
					]),
					E('div', { class: 'nm-grid' }, networks.map(n => this.renderNetwork(n, task)))
				]),
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, E('h3', {}, 'DHCP 地址预留')),
						E('button', {
							class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null,
							click: () => this.openReservationDialog(null)
						}, '添加地址预留')
					]),
					this.renderReservations(data.reservations || [], task),
					E('div', { class: 'nm-note' }, '预留地址通过 DHCP 固定分配给指定 MAC；客户端重新连接或续租后生效。')
				]),
				E('div', { class: 'nm-panel' }, [
					E('div', { class: 'nm-panel-head' }, [
						E('div', {}, [ E('h3', {}, '当前 DHCP 租约'), E('div', { class: 'nm-muted' }, '来自 dnsmasq 租约文件，只读。') ])
					]),
					this.renderLeases(data.leases || [])
				])
			];

		const tabs = [ [ 'local', '本地网络' ], [ 'wan', 'WAN 上网' ], [ 'ipv6', 'IPv6' ], [ 'ports', '网桥与端口' ], [ 'firewall', '防火墙' ], [ 'dns', 'DNS' ] ];

		return [
			E('div', { class: 'nm-head' }, [
				E('div', {}, [
					E('h2', {}, '高级网络'),
					E('div', { class: 'nm-muted' }, '这些设置会影响网络连通性；保存后需要确认，未确认会自动回滚。')
				]),
				E('div', { class: 'nm-quick-actions' }, [
					E('button', {
						class: 'btn cbi-button cbi-button-neutral',
						click: () => this.goHome()
					}, '← 返回常用版'),
					E('button', {
						class: 'btn cbi-button cbi-button-action', disabled: (this.loading || this.refreshing) ? 'disabled' : null,
						click: () => this.refresh()
					}, '刷新')
				])
			]),
			E('div', { class: 'nm-advanced-banner' }, '这里是完整的专业配置：本地网络接口、WAN、IPv6、网桥与端口、VLAN、防火墙、DNS/DoH、多 WAN 优先级。'),
			...this.renderGlobalNotices(data, task),
			E('div', { class: 'nm-tabs', role: 'tablist' }, tabs.map(t => E('button', {
				class: 'nm-tab' + (tab === t[0] ? ' active' : ''),
				role: 'tab',
				'aria-selected': tab === t[0] ? 'true' : 'false',
				click: () => this.switchTab(t[0])
			}, t[1]))),
			E('div', { class: 'nm-tab-content', role: 'tabpanel' }, tabContent),
			E('div', { class: 'nm-note' }, '本页面属于独立的 network-manager 模块，不改写 Wi-Fi 配置。访客/IoT 暂不做。')
		];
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
		const scope = task.kind === 'wan' ? `WAN ${task.target}` : task.kind === 'reservation' ? `地址预留 ${task.target || ''}` : task.kind === 'bridge' ? `网桥 ${task.target || ''}` : task.kind === 'local_network' ? `本地网络 ${task.target || ''}` : task.kind === 'ipv6' ? 'LAN IPv6' : task.kind === 'firewall_zone' ? `防火墙区域 ${task.target || ''}` : task.kind === 'port_forward' ? `端口转发 ${task.target || ''}` : task.kind === 'dmz' ? `DMZ ${task.target || ''}` : task.kind === 'wan_priority' ? `WAN 优先级 ${task.target || ''}` : task.kind === 'dns' ? `DNS ${task.target || ''}` : task.kind === 'port_role' ? `端口角色 ${task.target || ''}` : task.kind === 'vlan' ? `VLAN ${task.target || ''}` : '网络';
		const title = pending ? `${scope}新配置已生效，请确认保留` : confirmed ? '配置已确认，正在清理临时地址' : '网络配置任务';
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

	renderNetwork: function(n, task) {
		const dhcp = n.dhcp || {};
		const ssids = (n.ssids || []).map(s => s.ssid || '（隐藏）');
		const state = n.up ? '已连接' : '未运行';
		const badge = n.up ? 'ok' : 'err';
		const children = [
			E('div', { class: 'nm-card-head' }, [
				E('div', {}, [
					E('div', { class: 'nm-title' }, n.title || n.name),
					E('div', { class: 'nm-muted' }, `${n.name} · ${n.zone || '无 zone'} · ${n.proto || '未知协议'}`)
				]),
				E('span', { class: 'nm-badge ' + badge }, n.editable ? state : state + ' · 只读')
			]),
			E('div', { class: 'nm-grid2' }, [
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '路由器地址'), E('div', { class: 'v' }, n.ipaddr || '—') ]),
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '接口 / 设备'), E('div', { class: 'v' }, `${n.name} → ${n.device || '—'}`) ]),
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DHCPv4 状态'), E('div', { class: 'v' }, dhcp.enabled === false ? '已关闭（手动地址）' : '已启用') ]),
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DHCP 租期 / 地址数'), E('div', { class: 'v' }, `${dhcp.leasetime || '—'} / ${dhcp.limit ?? '—'}`) ]),
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DHCP 地址池'), E('div', { class: 'v' }, dhcp.start_addr ? `${dhcp.start_addr} – ${dhcp.end_addr}` : '—') ]),
				E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DHCP 下发的 DNS'), E('div', { class: 'v' }, (dhcp.dns && dhcp.dns.length) ? dhcp.dns.join(', ') : '自动（路由器）') ])
			]),
			E('div', { class: 'nm-muted' }, ssids.length ? `绑定的 SSID：${ssids.join('、')}` : '没有 Wi-Fi SSID 绑定此网络。'),
			(n.runtime_ipv4 && n.runtime_ipv4.length) ? E('div', { class: 'nm-muted' }, `运行时地址：${n.runtime_ipv4.join('、')}`) : null,
			(n.bridge_members && n.bridge_members.length) ? E('div', { class: 'nm-muted' }, `Bridge 成员：${n.bridge_members.join('、')}`) : null
		];

		if (n.editable) {
			let actions = [];

			if (n.primary) {
				actions.push(E('button', {
					class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
					click: () => this.openLanDialog(n)
				}, '编辑主网络'));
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

		return E('div', { class: 'nm-card' }, children);
	},

	renderReservations: function(list, task) {
		if (!list.length)
			return E('p', { class: 'nm-muted' }, '还没有地址预留。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '名称'), E('th', {}, 'MAC'), E('th', {}, 'IP 地址'), E('th', {}, '操作')
			])),
			E('tbody', {}, list.map(r => E('tr', {}, [
				E('td', {}, [ E('strong', {}, r.name || '（未命名）'), E('div', { class: 'nm-sub' }, r.section) ]),
				E('td', {}, (r.macs || []).join(', ') || '—'),
				E('td', {}, r.ip || '—'),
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
				E('th', {}, '主机名'), E('th', {}, 'IP 地址'), E('th', {}, 'MAC'), E('th', {}, '租约到期')
			])),
			E('tbody', {}, list.map(l => E('tr', {}, [
				E('td', {}, l.hostname || '（未知）'),
				E('td', {}, l.ip || '—'),
				E('td', {}, l.mac || '—'),
				E('td', {}, l.expires ? new Date(l.expires * 1000).toLocaleString() : '—')
			])))
		]));
	},

	renderIpv6Tab: function(data, task) {
		const lan = data.lan || {};
		const v6 = lan.ipv6 || {};
		const wan6 = (data.wan || []).find(w => w.proto == 'dhcpv6' || w.name == 'wan6') || null;
		const enabledCb = E('input', { type: 'checkbox', checked: v6.enabled !== false ? 'checked' : null });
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
			E('div', { class: 'nm-modal-intro' }, '这里控制主网络 lan 的 IPv6 地址分配：前缀委派、Router Advertisement 与有状态 DHCPv6 服务器。上游 WAN6/前缀来源目前只读。'),
			E('div', { class: 'nm-warning' }, '关闭“启用 IPv6 地址分配”会移除 lan 的 IPv6 前缀（ip6assign）并关闭 RA 和 DHCPv6；只影响 LAN，不会改动 WAN6。'),
			field('启用 IPv6 地址分配', E('label', { class: 'nm-check' }, [ enabledCb, '允许 lan 从可用前缀分配 IPv6 地址' ]), '关闭后 lan 不再分配 IPv6 地址；已有 IPv6 客户端会失效。'),
			field('LAN IPv6 前缀长度', prefixInput, '通常为 60 或 64（1–128）。来自 WAN6 或 ULA 前缀。'),
			field('Router Advertisement (RA)', E('label', { class: 'nm-check' }, [ raCb, '发送 RA，允许 SLAAC 自动配置' ]), '关闭后 IPv6 客户端不能通过 SLAAC 自动获得地址。'),
			field('DHCPv6 服务器', E('label', { class: 'nm-check' }, [ dhcp6Cb, '启用有状态 DHCPv6 地址分配' ]), '开启后 odhcpd 为客户端分配有状态 IPv6 地址；与 RA 可独立。'),
			E('div', { class: 'nm-info-strip' }, `当前 LAN IPv6：${(lan.runtime_ipv6 || []).join('、') || '未分配'}；ip6assign ${v6.prefix_len ?? '—'}；RA ${v6.ra === false ? '关闭' : '开启'}；DHCPv6 ${v6.dhcpv6 ? '开启' : '关闭'}。`),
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
							if (!res || res.ok !== true) { showDialogError(errorNode, res?.error || '应用 IPv6 配置失败'); return; }
							this.error = ''; this.notice = ''; this.timedOut = false;
							await this.refresh();
						}
						catch (e) { this.loading = false; showDialogError(errorNode, e.message || String(e)); }
					}
				}, '应用 IPv6 配置')
			])
		]);
		const statusRows = [
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'WAN6 协议 / 状态'), E('div', { class: 'v' }, `${wan6?.proto || '—'} / ${wan6 ? (wan6.up ? '已连接' : '未连接') : '—'}`) ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'WAN6 设备'), E('div', { class: 'v' }, wan6?.device || '—') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'WAN6 IPv6 地址'), E('div', { class: 'v' }, (wan6?.ipv6 || []).join('、') || '—') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'LAN 运行时 IPv6'), E('div', { class: 'v' }, (lan.runtime_ipv6 || []).join('、') || '未分配') ])
		];

		return [
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [ E('div', {}, [ E('h3', {}, 'WAN6 / IPv6 状态'), E('div', { class: 'nm-muted' }, 'WAN6 当前只读展示；上游 IPv6 连接由 WAN 页面的 wan6 配置和环境决定。') ]) ]),
				E('div', { class: 'nm-grid2' }, statusRows)
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [ E('div', {}, [ E('h3', {}, 'LAN IPv6 分发'), E('div', { class: 'nm-muted' }, '主网络 lan 的前缀、RA、DHCPv6 开关。') ]) ]),
				form
			])
		];
	},

	renderFirewallTab: function(data, task) {
		const fw = data.firewall || { zones: data.zones || [], redirects: [], dmz: { enabled: false, dest_ip: '' } };
		const zones = fw.zones || [];
		const redirects = fw.redirects || [];
		const dmz = fw.dmz || { enabled: false, dest_ip: '' };
		const zoneRows = zones.map(z => E('tr', {}, [
			E('td', {}, [ E('strong', {}, z.name), E('div', { class: 'nm-sub' }, z.section) ]),
			E('td', {}, (z.networks || []).join(', ') || '—'),
			E('td', {}, `${z.input} / ${z.output} / ${z.forward}`),
			E('td', {}, [ z.masq ? 'MASQ ' : '', z.mtu_fix ? 'MTU 修复' : '' ].filter(Boolean).join(' ') || '—'),
			E('td', {}, z.name === 'wan' ? '—' : (z.allow_wan ? '允许' : '不允许')),
			E('td', {}, E('div', { class: 'nm-actions' }, [
				E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openZoneDialog(z) }, '编辑'),
				(z.name !== 'lan' && z.name !== 'wan') ? E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteZone(z) }, '删除') : null
			]))
		]));
		const redirectRows = redirects.map(r => E('tr', {}, [
			E('td', {}, [ E('strong', {}, r.name || '（未命名）'), E('div', { class: 'nm-sub' }, r.section) ]),
			E('td', {}, r.proto || '—'),
			E('td', {}, `${r.src || 'wan'} : ${r.src_dport || '—'} → ${r.dest_ip || '—'} : ${r.dest_port || '—'}`),
			E('td', {}, r.enabled ? '已启用' : '已停用'),
			E('td', {}, E('div', { class: 'nm-actions' }, [
				E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openRedirectDialog(r) }, '编辑'),
				E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteRedirect(r) }, '删除')
			]))
		]));

		const dmzCb = E('input', { type: 'checkbox', checked: dmz.enabled ? 'checked' : null });
		const dmzIp = E('input', { type: 'text', value: dmz.dest_ip || '', placeholder: '例如 192.168.105.20' });
		const dmzError = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const dmzForm = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, 'DMZ 把所有来自 WAN 的端口转发到一台 LAN 主机（仅 IPv4）。开启前请确认主机自身防火墙。'),
			field('DMZ 主机 IP', dmzIp, '位于 LAN 子网内，不能是路由器、网络地址或广播地址。'),
			field('状态', E('label', { class: 'nm-check' }, [ dmzCb, '启用 DMZ' ])),
			dmzError,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn cbi-button-action important', disabled: task ? 'disabled' : null, click: async () => {
					hideDialogError(dmzError);
					try {
						let res = await callSaveDmz(this.data.revision, dmzCb.checked ? '1' : '0', dmzIp.value.trim());
						if (!res || res.ok !== true) { showDialogError(dmzError, res?.error || '保存 DMZ 失败'); return; }
						this.error = ''; this.notice = ''; this.timedOut = false; await this.refresh();
					} catch (e) { showDialogError(dmzError, e.message || String(e)); }
				} }, '保存 DMZ')
			])
		]);

		return [
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [ E('h3', {}, '防火墙区域'), E('div', { class: 'nm-muted' }, '区域策略、网络归属和是否允许访问 WAN；lan/wan 为内置区域。') ]),
					E('button', { class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null, click: () => this.openZoneDialog(null) }, '新建区域')
				]),
				zones.length ? E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
					E('thead', {}, E('tr', {}, [ E('th', {}, '区域'), E('th', {}, '接口'), E('th', {}, '入/出/转发'), E('th', {}, 'NAT'), E('th', {}, '访问 WAN'), E('th', {}, '操作') ])),
					E('tbody', {}, zoneRows)
				])) : E('p', { class: 'nm-muted' }, '没有防火墙区域。')
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [
					E('div', {}, [ E('h3', {}, '端口转发'), E('div', { class: 'nm-muted' }, 'WAN 入站端口映射到 LAN 主机；支持单端口或端口范围。') ]),
					E('button', { class: 'btn cbi-button cbi-button-add', disabled: task ? 'disabled' : null, click: () => this.openRedirectDialog(null) }, '添加端口转发')
				]),
				redirects.length ? E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
					E('thead', {}, E('tr', {}, [ E('th', {}, '名称'), E('th', {}, '协议'), E('th', {}, '外部端口 → 内部目标'), E('th', {}, '状态'), E('th', {}, '操作') ])),
					E('tbody', {}, redirectRows)
				])) : E('p', { class: 'nm-muted' }, '还没有端口转发规则。')
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [ E('div', {}, [ E('h3', {}, 'DMZ'), E('div', { class: 'nm-muted' }, '把 WAN 的入站流量全部转发到 LAN 中的一台主机。') ]) ]),
				dmzForm
			]),
			E('div', { class: 'nm-note' }, '只提供端口转发和 IPv4 DMZ；未做防火墙规则逐条编辑、UPnP 和 IPv6 端口转发。小修改也会进入 pending 确认并自动回滚。')
		];
	},

	openZoneDialog: function(existing) {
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
		const sel = (value, dflt) => {
			const v = value || dflt;
			return E('select', { class: 'cbi-input-select' }, [ 'ACCEPT', 'REJECT', 'DROP' ].map(x => optionEl(x, x, x === v)));
		};
		const inputSel = sel(existing?.input, 'REJECT');
		const outputSel = sel(existing?.output, 'ACCEPT');
		const forwardSel = sel(existing?.forward, 'REJECT');
		const masqCb = E('input', { type: 'checkbox', checked: existing?.masq ? 'checked' : null });
		const mtuCb = E('input', { type: 'checkbox', checked: existing?.mtu_fix ? 'checked' : null });
		const allowWanCb = E('input', { type: 'checkbox', checked: existing ? (existing.allow_wan ? 'checked' : null) : 'checked', disabled: existing?.name === 'wan' ? 'disabled' : null });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '区域决定接口默认的入站/出站/转发策略；修改 lan 或 wan 的策略可能影响当前访问。保存后需要确认，否则自动回滚。'),
			E('div', { class: 'nm-warning' }, '新建区域不会自动加入防火墙转发；如果勾选“允许访问 WAN”，会创建该区域到 wan 的 forwarding。'),
			field('区域名称', nameInput, '创建后不可改名；1–16 个字母/数字/下划线/点/横线。'),
			field('网络接口', netGrid, '一个接口只能属于一个防火墙区域。'),
			field('入站策略', inputSel, '进入路由器的流量。'),
			field('出站策略', outputSel, '从路由器发出的流量。'),
			field('转发策略', forwardSel, '经过路由器转发的流量。'),
			field('NAT 设置', E('div', { style: 'display:grid;gap:8px' }, [
				E('label', { class: 'nm-check' }, [ masqCb, '启用 MASQ（源地址伪装）' ]),
				E('label', { class: 'nm-check' }, [ mtuCb, '启用 MTU 修复（mtu_fix）' ])
			])),
			field('访问 WAN', E('label', { class: 'nm-check' }, [ allowWanCb, '允许该区域转发到 wan（访问互联网/上联）' ]), 'wan 区域本身不受此开关影响。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode);
					let nets = netBoxes.filter(x => x.cb.checked).map(x => x.name).join(',');
					this.startBusy('保存防火墙区域');
					try {
						let res = await callSaveFirewallZone(existing?.section || '', this.data.revision, nameInput.value.trim(), nets, inputSel.value, outputSel.value, forwardSel.value, masqCb.checked ? '1' : '0', mtuCb.checked ? '1' : '0', allowWanCb.checked ? '1' : '0');
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存防火墙区域失败'); ui.showModal(existing ? '编辑防火墙区域' : '新建防火墙区域', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '编辑防火墙区域' : '新建防火墙区域', body);
	},

	deleteZone: function(z) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除防火墙区域 ${z.name} 吗？区域仍有接口或被转发规则引用时后端会拒绝。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除防火墙区域');
					try {
						let res = await callDeleteFirewallZone(z.section, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除防火墙区域失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除区域')
			])
		]);
		ui.showModal('删除防火墙区域', body);
	},

	openRedirectDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '' });
		const protoSel = E('select', { class: 'cbi-input-select' }, [ [ 'tcp', 'TCP' ], [ 'udp', 'UDP' ], [ 'both', 'TCP + UDP' ] ].map(x => optionEl(x[0], x[1], x[0] === (existing?.proto === 'tcp udp' ? 'both' : existing?.proto || 'tcp'))));
		const extInput = E('input', { type: 'text', value: existing?.src_dport || '', placeholder: '例如 8080 或 8000-8010' });
		const ipInput = E('input', { type: 'text', value: existing?.dest_ip || '', placeholder: '例如 192.168.105.20' });
		const portInput = E('input', { type: 'text', value: existing?.dest_port || '', placeholder: '留空则与外部端口相同' });
		const enabledCb = E('input', { type: 'checkbox', checked: existing ? (existing.enabled ? 'checked' : null) : 'checked' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '从 WAN 端口转发到 LAN 主机的端口转发规则（DNAT）。保存后需要确认，否则自动回滚。'),
			field('规则名称', nameInput, '便于识别的名称，不能为空，最长 64 字节。'),
			field('协议', protoSel),
			field('外部端口（WAN）', extInput, '1–65535 的单端口或起止范围，例如 8080 或 8000-8010。'),
			field('内部 IP', ipInput, '必须位于当前 LAN 子网内，不能是路由器地址、网络地址或广播地址。'),
			field('内部端口', portInput, '留空表示与外部端口相同。'),
			field('状态', E('label', { class: 'nm-check' }, [ enabledCb, '启用此规则' ])),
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
				} }, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '编辑端口转发' : '添加端口转发', body);
	},

	deleteRedirect: function(r) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除端口转发规则 ${r.name || r.section} 吗？`),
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
		const modeSel = E('select', { class: 'cbi-input-select' }, [
			optionEl('auto', '自动（沿用 WAN/上游下发的 DNS）', mode === 'auto'),
			optionEl('custom', '自定义上游 DNS（IPv4）', mode === 'custom'),
			optionEl('doh', 'DNS over HTTPS（DoH）', mode === 'doh')
		]);
		const serversInput = E('input', { type: 'text', value: (dns.servers || []).join(', '), placeholder: '例如 1.1.1.1, 8.8.8.8' });
		const urlInput = E('input', { type: 'text', value: dns.doh?.url || 'https://cloudflare-dns.com/dns-query' });
		const bootstrapInput = E('input', { type: 'text', value: dns.doh?.bootstrap || '1.1.1.1,1.0.0.1' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const sync = () => {
			serversInput.disabled = modeSel.value !== 'custom';
			urlInput.disabled = modeSel.value !== 'doh';
			bootstrapInput.disabled = modeSel.value !== 'doh';
		};
		modeSel.addEventListener('change', sync);
		sync();
		const setDoh = (url, boot) => {
			modeSel.value = 'doh';
			urlInput.value = url; bootstrapInput.value = boot;
			sync();
		};
		const form = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '选择路由器的上游 DNS 解析方式。自动模式沿用 WAN/上游提供；自定义模式让 dnsmasq 忽略运营商 DNS 并只使用指定服务器；DoH 通过 https-dns-proxy 加密到解析器。'),
			E('div', { class: 'nm-warning' }, '切换上游 DNS 可能让解析短暂中断；保存后请确认。DoH 需要 https-dns-proxy 包；关闭 DoH 时会恢复切换前的 dnsmasq 配置，再由目标模式接管。'),
			!dns.doh_available ? E('div', { class: 'nm-warning' }, '当前未安装 https-dns-proxy，DoH 模式不可用。自动/自定义上游 DNS 仍可用；请先在软件源安装该包。') : null,
			field('上游 DNS 模式', modeSel),
			field('自定义上游 DNS 服务器', serversInput, '仅 IPv4；多个用逗号或空格分隔。此模式会设置 dnsmasq noresolv=1。'),
			field('DoH URL', urlInput, '必须为 https:// 开头的 RFC 8484 DoH endpoint。'),
			field('DoH bootstrap DNS', bootstrapInput, '用于解析 DoH 域名的普通 IPv4 DNS；多个用逗号分隔。'),
			E('div', { class: 'nm-actions' }, [
				E('span', { class: 'nm-muted' }, '快捷填充：'),
				E('button', { class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null, click: () => setDoh('https://cloudflare-dns.com/dns-query', '1.1.1.1,1.0.0.1') }, 'Cloudflare'),
				E('button', { class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null, click: () => setDoh('https://dns.google/dns-query', '8.8.8.8,8.8.4.4') }, 'Google'),
				E('button', { class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null, click: () => setDoh('https://dns.quad9.net/dns-query', '9.9.9.9,149.112.112.112') }, 'Quad9')
			]),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn cbi-button-action important', disabled: task ? 'disabled' : null, click: async () => {
					hideDialogError(errorNode);
					this.loading = true;
					try {
						let res = await callSaveDns(this.data.revision, modeSel.value, serversInput.value.trim(), urlInput.value.trim(), bootstrapInput.value.trim());
						this.loading = false;
						if (!res || res.ok !== true) { showDialogError(errorNode, res?.error || '应用 DNS 配置失败'); return; }
						this.error = ''; this.notice = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.loading = false; showDialogError(errorNode, e.message || String(e)); }
				} }, '应用 DNS 设置')
			])
		]);
		const kv = [
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '当前模式'), E('div', { class: 'v' }, mode === 'custom' ? '自定义上游 DNS' : mode === 'doh' ? 'DoH' : '自动（WAN/上游）') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '当前自定义上游'), E('div', { class: 'v' }, (dns.servers || []).join(', ') || '—') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, '当前 DoH URL'), E('div', { class: 'v' }, dns.doh?.url || '—') ]),
			E('div', { class: 'nm-kv' }, [ E('div', { class: 'k' }, 'DoH 组件'), E('div', { class: 'v' }, dns.doh_available ? 'https-dns-proxy 已安装' : '未安装') ])
		];
		return [
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [ E('div', {}, [ E('h3', {}, '当前上游 DNS'), E('div', { class: 'nm-muted' }, '来自 /etc/config/dhcp 与 https-dns-proxy 的当前状态；DHCP 下发给客户端的 DNS 仍由本地 dnsmasq 处理。') ]) ]),
				E('div', { class: 'nm-grid2' }, kv)
			]),
			E('div', { class: 'nm-panel' }, [
				E('div', { class: 'nm-panel-head' }, [ E('div', {}, [ E('h3', {}, '上游 DNS / DoH 设置'), E('div', { class: 'nm-muted' }, '修改路由器解析上游；不会更改 LAN/DHCP 下发的 DNS，也不会更改防火墙放行。') ]) ]),
				form
			])
		];
	},

	renderBridges: function(bridges, task) {
		if (!bridges.length)
			return E('p', { class: 'nm-muted' }, '还没有网桥。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '网桥'), E('th', {}, '配置端口'), E('th', {}, '运行成员'), E('th', {}, 'STP'), E('th', {}, '使用接口'), E('th', {}, '操作')
			])),
			E('tbody', {}, bridges.map(b => E('tr', {}, [
				E('td', {}, [ E('strong', {}, b.name), E('div', { class: 'nm-sub' }, b.section) ]),
				E('td', {}, (b.ports || []).join(', ') || '—'),
				E('td', {}, (b.runtime_members || []).join(', ') || '—'),
				E('td', {}, b.stp ? '开启' : '关闭'),
				E('td', {}, (b.used_by || []).join(', ') || '未使用'),
				E('td', {}, E('div', { class: 'nm-actions' }, [
					E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openBridgeDialog(b) }, '编辑'),
					E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteBridge(b) }, '删除')
				]))
			])))
		]));
	},

	renderWan: function(wan, task) {
		if (!wan.length)
			return E('p', { class: 'nm-muted' }, '没有 WAN 接口。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '接口'), E('th', {}, '协议'), E('th', {}, '设备'), E('th', {}, '状态'),
				E('th', {}, '地址'), E('th', {}, '网关'), E('th', {}, 'DNS'), E('th', {}, '操作')
			])),
			E('tbody', {}, wan.map(w => E('tr', {}, [
				E('td', {}, [ E('strong', {}, w.name), w.zone ? E('div', { class: 'nm-sub' }, `zone ${w.zone}`) : null ]),
				E('td', {}, [ w.proto || '—', E('div', { class: 'nm-sub' }, w.metric != null ? `metric ${w.metric}` : 'metric 默认') ]),
				E('td', {}, w.device || '—'),
				E('td', {}, E('span', { class: 'nm-badge ' + (w.up ? 'ok' : 'off') }, w.up ? '已连接' : '未连接')),
				E('td', {}, (w.ipv4 || []).join(', ') || '—'),
				E('td', {}, w.gateway || '—'),
				E('td', {}, (w.dns || []).join(', ') || '—'),
				E('td', {}, E('div', { class: 'nm-actions' }, [
					w.editable ? E('button', {
						class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
						click: () => this.openWanDialog(w)
					}, '编辑') : null,
					w.zone === 'wan' ? E('button', {
						class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null,
						click: () => this.openWanPriorityDialog(w)
					}, '路由优先级') : null,
					!w.editable && w.zone !== 'wan' ? E('span', { class: 'nm-muted' }, '只读') : null
				]))
			])))
		]));
	},

	renderPorts: function(ports, task) {
		if (!ports.length)
			return E('p', { class: 'nm-muted' }, '没有可显示的物理端口。');

		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [
				E('th', {}, '端口'), E('th', {}, '类型'), E('th', {}, '链路'),
				E('th', {}, '协商速率'), E('th', {}, '角色'), E('th', {}, '所属网络'), E('th', {}, 'Bridge'), E('th', {}, '操作')
			])),
			E('tbody', {}, ports.map(p => E('tr', {}, [
				E('td', {}, E('strong', {}, p.name)),
				E('td', {}, p.devtype || '—'),
				E('td', {}, E('span', { class: 'nm-badge ' + (p.carrier ? 'ok' : 'off') }, p.carrier ? '已连接' : (p.up ? '未插线' : '未启用'))),
				E('td', {}, p.speed || '—'),
				E('td', {}, E('span', { class: 'nm-badge ' + (p.role === 'wan' ? 'err' : p.role === 'lan' ? 'ok' : 'off') }, p.role === 'wan' ? 'WAN' : p.role === 'lan' ? 'LAN' : p.role === 'other' ? '其他' : '未分配')),
				E('td', {}, p.owner || '未归属'),
				E('td', {}, p.bridge || '—'),
				E('td', {}, E('button', { class: 'btn cbi-button cbi-button-action', disabled: task ? 'disabled' : null, click: () => this.openPortRoleDialog(p) }, '设置角色'))
			])))
		]));
	},

	renderVlans: function(vlans, task) {
		if (!vlans.length)
			return E('p', { class: 'nm-muted' }, '还没有 VLAN 子接口。');
		return E('div', { class: 'nm-table-wrap' }, E('table', { class: 'table nm-table' }, [
			E('thead', {}, E('tr', {}, [ E('th', {}, 'VLAN 设备'), E('th', {}, '底层端口'), E('th', {}, 'VLAN ID'), E('th', {}, '使用接口'), E('th', {}, '操作') ])),
			E('tbody', {}, vlans.map(v => E('tr', {}, [
				E('td', {}, [ E('strong', {}, v.name), E('div', { class: 'nm-sub' }, v.section) ]),
				E('td', {}, v.ifname || '—'), E('td', {}, String(v.vid ?? '—')),
				E('td', {}, (v.used_by || []).join(', ') || '—'),
				E('td', {}, E('div', { class: 'nm-actions' }, [
					E('button', { class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null, click: () => this.openVlanDialog(v) }, '编辑'),
					E('button', { class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null, click: () => this.deleteVlan(v) }, '删除')
				]))
			])))
		]));
	},

	openPortRoleDialog: function(port) {
		const roleSel = E('select', { class: 'cbi-input-select' }, [
			optionEl('lan', 'LAN：加入主网络 br-lan 网桥', port.role === 'lan'),
			optionEl('wan', 'WAN：移出网桥并创建独立 DHCP WAN 接口', port.role === 'wan'),
			optionEl('unassigned', '未分配：移出网桥/删除自动 WAN 接口', port.role === 'unassigned' || port.role === 'other')
		]);
		roleSel.value = port.role === 'other' ? 'unassigned' : (port.role || 'unassigned');
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `端口 ${port.name} 当前角色：${port.role === 'wan' ? 'WAN' : port.role === 'lan' ? 'LAN' : port.role === 'other' ? '其他区域' : '未分配'}；当前归属 ${port.owner || '—'}，网桥 ${port.bridge || '—'}。`),
			E('div', { class: 'nm-warning' }, '切换端口角色会立刻影响该端口上的连通性：WAN 模式会创建 nmw_<端口>（proto dhcp、zone wan、metric 30）；切回 LAN/未分配时会删除这种自动 WAN 接口。被普通接口直接占用的端口、或网桥最后一个端口会被拒绝。保存后需确认。'),
			field('目标角色', roleSel),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode); this.startBusy('更改端口角色');
					try {
						let res = await callSavePortRole(port.name, this.data.revision, roleSel.value);
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '设置端口角色失败'); ui.showModal(`端口角色 · ${port.name}`, body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并等待确认')
			])
		]);
		ui.showModal(`端口角色 · ${port.name}`, body);
	},

	openVlanDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', placeholder: '例如 lan6.20', disabled: existing ? 'disabled' : null });
		const physical = (this.data.ports || []).filter(p => !p.internal);
		const portSel = E('select', { class: 'cbi-input-select' }, physical.map(p => optionEl(p.name, `${p.name}${p.bridge ? ' · 网桥 ' + p.bridge : p.owner ? ' · 接口 ' + p.owner : ' · 未分配'}`, p.name === existing?.ifname)));
		if (existing) portSel.value = existing.ifname;
		const vidInput = E('input', { type: 'text', value: existing ? String(existing.vid ?? '') : '', placeholder: '1–4094' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '创建 802.1Q VLAN 子接口（UCI device type 8021q）。底层物理端口必须已从网桥/接口释放；创建后可在“本地网络 → 新建本地网络”的网桥/设备下拉里选择它。'),
			E('div', { class: 'nm-warning' }, '它不是网桥端口 VLAN filtering 配置，而是基于物理端口的 VLAN 子接口；需要交换机对端按 802.1Q tag 配合。保存后需确认。'),
			field('VLAN 设备名', nameInput, 'UCI 设备名，创建后不可改，例如 lan6.20 或 vlan20。'),
			field('底层物理端口', portSel, '必须未被网桥或其他接口使用。'),
			field('VLAN ID', vidInput, '1–4094。'),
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
				} }, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '编辑 VLAN 子接口' : '新建 VLAN 子接口', body);
	},

	deleteVlan: function(v) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除 VLAN 子接口 ${v.name}（${v.ifname} / VLAN ${v.vid}）吗？仍被接口使用时后端会拒绝。`),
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
			return E('label', { class: disabled ? 'disabled' : null, title: usedOther ? `已被网桥 ${p.bridge} 使用` : usedInterface ? `已被接口 ${p.owner} 使用` : '' }, [ cb, p.name ]);
		}));
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '网桥用于把物理端口聚合后提供给本地网络使用。保存后需要确认；未确认会自动回滚。已有接口使用的网桥不能删除。'),
			field('网桥名称', nameInput, '名称创建后不可改，建议 br- 前缀，例如 br-extra。'),
			field('端口', portGrid, '只能选择未被其他网桥/WAN 接口占用的物理端口。若端口已被 br-lan 使用，请先编辑 br-lan 释放。'),
			field('STP', E('label', { class: 'nm-check' }, [ stpCb, '启用生成树协议（一般家庭网络保持关闭）' ])),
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
				}, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '编辑网桥' : '新建网桥', body);
	},

	deleteBridge: function(b) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除网桥 ${b.name} 吗？${(b.used_by || []).length ? '它仍被接口使用，需先解除。' : ''}`),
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
		for (const v of (this.data.vlans || [])) deviceObjs.push({ name: v.name, used: (v.used_by || []).length > 0, label: `${v.name} · VLAN ${v.vid} on ${v.ifname}` });
		let defaultDev = existing?.device || (deviceObjs.find(d => !d.used)?.name) || deviceObjs[0]?.name || '';
		const deviceSel = E('select', { class: 'cbi-input-select' }, deviceObjs.map(d => optionEl(d.name, d.label, d.name === defaultDev)));
		if (existing?.device) deviceSel.value = existing.device;
		const ipInput = E('input', { type: 'text', value: existing?.ipaddr || '', placeholder: '例如 192.168.120.1/24' });
		const startInput = E('input', { type: 'text', value: existing?.dhcp?.start_addr || '', placeholder: '例如 192.168.120.100' });
		const endInput = E('input', { type: 'text', value: existing?.dhcp?.end_addr || '', placeholder: '例如 192.168.120.199' });
		let leaseOptions = LEASE_OPTIONS.slice();
		const leaseValue = existing?.dhcp?.leasetime || '12h';
		if (!leaseOptions.some(x => x[0] === leaseValue)) leaseOptions.push([ leaseValue, leaseValue ]);
		const leaseSel = E('select', { class: 'cbi-input-select' }, leaseOptions.map(x => optionEl(x[0], x[1], x[0] === leaseValue)));
		const dhcpCb = E('input', { type: 'checkbox', checked: existing ? (existing.dhcp && existing.dhcp.enabled === false ? null : 'checked') : 'checked' });
		const dnsInput = E('input', { type: 'text', value: (existing?.dhcp?.dns || []).join(', ') });
		const zoneOpts = [ optionEl('', '不加入防火墙区域', (existing?.zone || '') === '') ];
		for (const z of (this.data.zones || [])) zoneOpts.push(optionEl(z.name, z.name, z.name === (existing?.zone || '')));
		const zoneSel = E('select', { class: 'cbi-input-select' }, zoneOpts);
		if (!existing && (this.data.zones || []).some(z => z.name === 'lan')) zoneSel.value = 'lan';
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '额外本地网络是独立静态子网；需先选择网桥，且该网桥不能被其他接口使用。保存需要确认。'),
			E('div', { class: 'nm-warning' }, '这是额外本地网络，不是访客/IoT 模板；不会自动创建隔离策略。防火墙区域决定其访问范围，请按需选择。'),
			field('接口名称', nameInput, 'UCI interface 名称，创建后不可修改。'),
			field('网桥设备', deviceSel, '接口使用的二层网桥；一个网桥只能给一个接口使用。'),
			field('路由器 IPv4 地址', ipInput, 'CIDR，RFC1918，前缀 8–29，不能与现有子网重叠。'),
			field('DHCP 起始地址', startInput, '位于子网内的静态地址池起点，不能包含路由器地址。'),
			field('DHCP 结束地址', endInput, '地址池终点。'),
			field('DHCP 租期', leaseSel, '租约到期时间。'),
			field('DHCPv4 服务器', E('label', { class: 'nm-check' }, [ dhcpCb, '启用 DHCPv4 地址分配' ])),
			field('DHCP 下发的 DNS', dnsInput, '可选，留空表示路由器自身；多个用逗号/空格分隔，仅 IPv4。'),
			field('防火墙区域', zoneSel, '新接口会加入所选 zone；选择“不加入”则不会被防火墙放行。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-action important', click: async () => {
					hideDialogError(errorNode);
					this.startBusy('保存本地网络接口');
					try {
						let res = await callSaveLocalNetwork(existing?.section || '', this.data.revision, nameInput.value.trim(), deviceSel.value, ipInput.value.trim(), startInput.value.trim(), endInput.value.trim(), leaseSel.value, dhcpCb.checked ? '1' : '0', dnsInput.value.trim(), true, zoneSel.value);
						if (!res || res.ok !== true) { this.stopBusy(); showDialogError(errorNode, res?.error || '保存本地网络失败'); ui.showModal(existing ? '编辑本地网络' : '新建本地网络', body); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '编辑本地网络' : '新建本地网络', body);
	},

	deleteLocalNetwork: function(n) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除本地网络接口 ${n.name} 吗？会删除其 DHCP 配置并移出防火墙区域；被 Wi-Fi 使用时必须先在 Wi-Fi 页面解除绑定。`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', { class: 'btn cbi-button-remove important', click: async () => {
					this.startBusy('删除本地网络接口');
					try {
						let res = await callDeleteLocalNetwork(n.name, this.data.revision);
						if (!res || res.ok !== true) { this.stopBusy(); this.error = res?.error || '删除本地网络失败'; await this.refresh(); return; }
						this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
					} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
				} }, '删除本地网络')
			])
		]);
		ui.showModal('删除本地网络', body);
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
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, [
				E('div', {}, '修改主网络会重新加载 network 和 DHCP，已连接设备可能短暂中断。'),
				E('div', {}, '高风险变更采用持久试用：未在倒计时内确认，即使 rpcd 重启或设备重启也会恢复旧配置。')
			]),
			E('div', { class: 'nm-warning' }, [
				E('strong', {}, 'LAN 地址变更的注意事项：'),
				' 旧地址会作为临时管理地址保留到确认/超时；确认后旧地址移除，新地址立即生效。',
				' 如果修改了 LAN 地址，确认后请按页面提示转到新地址并重新登录 LuCI。',
				' 默认等待 120 秒；超时会自动回滚。'
			]),
			field('路由器地址', ipInput, 'IPv4 CIDR，例如 192.168.105.1/24。仅支持 RFC1918 私有地址，前缀 8–29。'),
			field('DHCP 起始地址', startInput, '第一个可分配的地址；必须在新 LAN 子网内，且不能包含路由器地址。'),
			field('DHCP 结束地址', endInput, '最后一个可分配的地址；地址池最多 4096 个地址。'),
			field('DHCP 租期', leaseSel, '租约到期时间。修改后客户端在下一次续租时生效。'),
			field('DHCPv4 服务器', E('label', { class: 'nm-check' }, [ dhcpCb, '启用 DHCPv4 地址分配' ]), '关闭后新设备需要手动配置 IP；已有客户端仍保留当前地址，IPv6/RA 设置不受此开关影响。'),
			field('DHCP 下发的 DNS', dnsInput, '可选，留空表示使用路由器自身；多个用逗号或空格分隔，仅 IPv4。'),
			E('div', { class: 'nm-info-strip' }, `当前配置：${n.ipaddr || '—'}，租期 ${leaseValue}。此版本只修改主网络 lan；不会改动 Wi-Fi、WAN 或防火墙。`),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('应用主网络配置');
						try {
							let res = await callUpdateLan(this.data.revision, ipInput.value.trim(), startInput.value.trim(), endInput.value.trim(), leaseSel.value, dhcpCb.checked ? '1' : '0', dnsInput.value.trim(), true);

							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '应用失败，请检查配置');
								ui.showModal('修改主网络', body);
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
				}, '应用并等待确认')
			])
		]);

		ui.showModal('修改主网络', body);
	},

	openReservationDialog: function(existing) {
		const nameInput = E('input', { type: 'text', value: existing?.name || '', spellcheck: 'false', autocomplete: 'off' });
		const macInput = E('input', { type: 'text', value: (existing?.macs || []).join(', '), spellcheck: 'false', autocomplete: 'off' });
		const ipInput = E('input', { type: 'text', value: existing?.ip || '', spellcheck: 'false', autocomplete: 'off' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '地址预留会让 DHCP 始终把指定 IP 分配给该 MAC。保存后需要确认；未确认会自动回滚。'),
			field('名称（可选）', nameInput, '设备名称或 DNS 主机名，最多 63 字节。'),
			field('MAC 地址', macInput, '格式 aa:bb:cc:dd:ee:ff；多个 MAC 用逗号分隔。不能使用组播/广播/全零 MAC。'),
			field('预留 IP 地址', ipInput, `必须位于当前 LAN 子网内，且不能是网关、网络或广播地址。`),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('保存 DHCP 地址预留');
						try {
							let res = await callSaveReservation(existing?.section || '', this.data.revision, nameInput.value.trim(), macInput.value.trim(), ipInput.value.trim());
							if (!res || res.ok !== true) {
								this.stopBusy();
								showDialogError(errorNode, res?.error || '保存地址预留失败');
								ui.showModal(existing ? '修改地址预留' : '添加地址预留', body);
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
				}, '保存并等待确认')
			])
		]);
		ui.showModal(existing ? '修改地址预留' : '添加地址预留', body);
	},

	deleteReservation: function(item) {
		const body = E('div', { class: 'nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, `要删除地址预留吗？${item.name ? item.name + ' · ' : ''}${item.ip || ''}（${(item.macs || []).join(', ')}）`),
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-remove important',
					click: async () => {
						this.startBusy('删除 DHCP 地址预留');
						try {
							let res = await callDeleteReservation(item.section, this.data.revision);
							if (!res || res.ok !== true) {
								this.stopBusy();
								this.error = res?.error || '删除地址预留失败';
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
				}, '删除地址预留')
			])
		]);
		ui.showModal('删除地址预留', body);
	},

	openWanPriorityDialog: function(w) {
		const metricInput = E('input', { type: 'text', value: w.metric != null ? String(w.metric) : '', placeholder: '留空表示默认（不设置 metric）' });
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, '多个 WAN 同时提供默认路由时，netifd 使用接口 metric 决定优先级：数值越小越优先。主 WAN 故障时，内核可退到次优 WAN 路由。'),
			E('div', { class: 'nm-warning' }, '这里只设置默认路由优先级，不实现 mwan3 的流量分流/负载均衡；修改会在 reload 后影响默认路由来源，保存后需确认。'),
			E('div', { class: 'nm-info-strip' }, `WAN ${w.name} · ${w.proto || '—'} · 当前 metric ${w.metric != null ? w.metric : '默认'} · 网关 ${w.gateway || '—'}`),
			field('路由 metric（1–65535）', metricInput, '越小越优先，例如主 WAN 设置 10，备用 WAN 设置 20；留空表示删除 metric（回到默认）。'),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('保存 WAN 路由优先级');
						try {
							let res = await callSaveWanMetric(w.name, this.data.revision, metricInput.value.trim());
							if (!res || res.ok !== true) {
								this.stopBusy(); showDialogError(errorNode, res?.error || '保存 WAN 优先级失败');
								ui.showModal(`WAN 路由优先级 · ${w.name}`, body); return;
							}
							this.stopBusy(); this.notice = ''; this.error = ''; this.timedOut = false; await this.refresh();
						} catch (e) { this.stopBusy(); this.error = e.message || String(e); await this.refresh(); }
					}
				}, '保存并等待确认')
			])
		]);
		ui.showModal(`WAN 路由优先级 · ${w.name}`, body);
	},

	openWanDialog: function(w) {
		const protoSel = E('select', { class: 'cbi-input-select' }, [
			optionEl('dhcp', 'DHCP（自动获取地址）', w.proto === 'dhcp'),
			optionEl('static', '静态 IPv4 地址', w.proto === 'static'),
			optionEl('pppoe', 'PPPoE（宽带拨号）', w.proto === 'pppoe')
		]);
		const ipInput = E('input', { type: 'text', value: w.config_ipaddr || '', spellcheck: 'false', autocomplete: 'off' });
		const gwInput = E('input', { type: 'text', value: w.config_gateway || '', spellcheck: 'false', autocomplete: 'off' });
		const dnsInput = E('input', { type: 'text', value: (w.config_dns || []).join(', '), spellcheck: 'false', autocomplete: 'off' });
		const userInput = E('input', { type: 'text', value: w.username || '', spellcheck: 'false', autocomplete: 'off' });
		const passInput = E('input', {
			type: 'password', value: '', autocomplete: 'new-password',
			placeholder: w.has_password ? '留空保持当前密码' : '请输入 PPPoE 密码'
		});
		const errorNode = E('div', { class: 'nm-dialog-error', style: 'display:none' });
		const staticBox = E('div', {}, [
			field('WAN IPv4 地址', ipInput, 'CIDR，例如 203.0.113.2/24。仅 IPv4，前缀 1–30。'),
			field('网关', gwInput, '必须位于 WAN 子网内，且不能等于 WAN 地址或网络/广播地址。'),
			field('DNS 服务器', dnsInput, '可选；多个用逗号或空格分隔，仅 IPv4，例如 1.1.1.1, 8.8.8.8。')
		]);
		const pppoeBox = E('div', {}, [
			field('PPPoE 用户名', userInput, '运营商提供的宽带账号。'),
			field('PPPoE 密码', passInput, w.has_password ? '已有密码不会回显；留空表示保持当前密码。' : '首次配置 PPPoE 必须填写密码；密码不会回显。')
		]);

		function syncFields() {
			staticBox.style.display = protoSel.value === 'static' ? '' : 'none';
			pppoeBox.style.display = protoSel.value === 'pppoe' ? '' : 'none';
		}

		protoSel.addEventListener('change', syncFields);
		syncFields();

		const body = E('div', { class: 'nm-form nm-modal' }, [
			E('div', { class: 'nm-modal-intro' }, [
				E('div', {}, `修改 WAN 接口 ${w.name}（${w.device || '未知设备'}）会重新加载网络配置，依赖此 WAN 的连接可能中断。`),
				E('div', {}, '修改采用持久试用：未在倒计时内确认会自动回滚。若你正通过该 WAN 远程管理设备，连接可能暂时中断，超时后恢复。')
			]),
			E('div', { class: 'nm-warning' }, '修改 DHCP/静态地址/PPPoE 会影响这条 WAN 的上网方式；请确认账号、网关和 DNS 正确。当前 WAN6（IPv6）和端口角色不在此轮编辑范围。'),
			field('连接方式', protoSel, 'DHCP 自动获取，或静态 IPv4，或 PPPoE 宽带拨号。'),
			staticBox,
			pppoeBox,
			E('div', { class: 'nm-info-strip' }, `当前状态：${w.proto || '—'}，${w.up ? '已连接' : '未连接'}${w.has_password ? '，已保存 PPPoE 密码' : ''}。密码不会在页面或 API 中返回。`),
			errorNode,
			E('div', { class: 'nm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('应用 WAN 配置');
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
								showDialogError(errorNode, res?.error || '应用 WAN 配置失败，请检查输入');
								ui.showModal('修改 WAN 配置', body);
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
				}, '应用并等待确认')
			])
		]);

		ui.showModal('修改 WAN 配置', body);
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
				window.setTimeout(() => this.refresh(), 1600);
			}
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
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
