'use strict';

'require view';
'require rpc';
'require ui';
'require dom';

const callStatus = rpc.declare({ object: 'wifi.manager', method: 'status' });
const callRadios = rpc.declare({ object: 'wifi.manager', method: 'radios' });
const callInterfaces = rpc.declare({ object: 'wifi.manager', method: 'interfaces' });
const callNetworks = rpc.declare({ object: 'wifi.manager', method: 'networks' });
const callCapabilities = rpc.declare({
	object: 'wifi.manager', method: 'capabilities', params: ['radio']
});
const callSetRadio = rpc.declare({
	object: 'wifi.manager', method: 'set_radio',
	params: ['name', 'base_revision', 'channel', 'mode', 'width', 'disabled']
});
const callSetRadioTx = rpc.declare({
	object: 'wifi.manager', method: 'set_radio',
	params: ['name', 'base_revision', 'channel', 'mode', 'width', 'disabled', 'txpower']
});
const callSetRadioCountry = rpc.declare({
	object: 'wifi.manager', method: 'set_radio',
	params: ['name', 'base_revision', 'channel', 'mode', 'width', 'disabled', 'country']
});
const callSetRadioAll = rpc.declare({
	object: 'wifi.manager', method: 'set_radio',
	params: ['name', 'base_revision', 'channel', 'mode', 'width', 'disabled', 'txpower', 'country']
});
const callScanNearby = rpc.declare({
	object: 'wifi.manager', method: 'scan_nearby', params: ['radio']
});
const callCreateInterface = rpc.declare({
	object: 'wifi.manager', method: 'create_interface',
	params: ['base_revision', 'device', 'ssid', 'network', 'encryption', 'key', 'hidden', 'disabled']
});
const callUpdateInterface = rpc.declare({
	object: 'wifi.manager', method: 'update_interface',
	params: ['section', 'base_revision', 'device', 'ssid', 'network', 'encryption', 'key', 'hidden', 'disabled']
});
const callSetInterfaceEnabled = rpc.declare({
	object: 'wifi.manager', method: 'set_interface_enabled',
	params: ['section', 'base_revision', 'enabled']
});
const callDeleteInterface = rpc.declare({
	object: 'wifi.manager', method: 'delete_interface',
	params: ['section', 'base_revision']
});
const callConfirm = rpc.declare({
	object: 'wifi.manager', method: 'confirm', params: ['task']
});
const callRollback = rpc.declare({
	object: 'wifi.manager', method: 'rollback', params: ['task']
});

const STYLE = [
	'.wm-page .wm-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}',
	'.wm-page .wm-head h2{margin:0}',
	'.wm-page .wm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:18px}',
	'.wm-page .wm-card{border:1px solid rgba(127,127,127,.25);border-radius:8px;padding:16px;background:var(--background-color-high,#fff)}',
	'.wm-page .wm-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}',
	'.wm-page .wm-title{font-size:18px;font-weight:700}',
	'.wm-page .wm-muted{opacity:.7;font-size:13px}',
	'.wm-page .wm-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:600}',
	'.wm-page .wm-badge.ok{background:#d1fae5;color:#065f46}',
	'.wm-page .wm-badge.off{background:#e5e7eb;color:#374151}',
	'.wm-page .wm-badge.err{background:#fee2e2;color:#991b1b}',
	'.wm-page .wm-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}',
	'.wm-page .wm-kv{background:rgba(127,127,127,.08);border-radius:6px;padding:8px 10px}',
	'.wm-page .wm-kv .k{font-size:12px;opacity:.62}',
	'.wm-page .wm-kv .v{font-weight:600;margin-top:2px;word-break:break-word}',
	'.wm-page .wm-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}',
	'.wm-page .wm-stat{border:1px solid rgba(127,127,127,.22);border-radius:8px;padding:12px 14px}',
	'.wm-page .wm-stat b{font-size:22px;display:block}',
	'.wm-page .wm-task{border:1px solid #f59e0b;background:rgba(245,158,11,.13);border-radius:10px;padding:16px;margin-bottom:18px;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}',
	'.wm-page .wm-task-title{font-weight:700;font-size:15px}',
	'.wm-page .wm-task-desc{font-size:13px;line-height:1.55;margin-top:3px}',
	'.wm-page .wm-countdown{font-variant-numeric:tabular-nums;font-weight:700;font-size:16px}',
	'.wm-page .wm-actions{display:flex;gap:6px;flex-wrap:wrap}',
	'.wm-page .wm-table-wrap{overflow-x:auto}',
	'.wm-page table.wm-table{width:100%;border-collapse:collapse}',
	'.wm-page table.wm-table th,.wm-page table.wm-table td{padding:9px 10px;text-align:left;border-bottom:1px solid rgba(127,127,127,.2);vertical-align:middle}',
	'.wm-page table.wm-table th{font-size:12px;opacity:.7;text-transform:uppercase}',
	'.wm-page .wm-sub{font-size:12px;opacity:.6;margin-top:2px}',
	'.wm-page .wm-note{font-size:12px;opacity:.68;margin-top:10px}',
	'.wm-modal{font-size:14px;line-height:1.5}',
	'.wm-modal .wm-modal-intro{margin:0 0 18px;padding:11px 13px;border-radius:8px;background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.18);font-size:13px;line-height:1.55}',
	'.wm-modal .wm-field{display:grid;grid-template-columns:150px minmax(0,1fr);gap:6px 20px;align-items:start;margin:0 0 15px}',
	'.wm-modal .wm-field-label{font-weight:600;padding-top:9px;line-height:1.35}',
	'.wm-modal .wm-field-control{min-width:0}',
	'.wm-modal input[type=text],.wm-modal input[type=password],.wm-modal select{width:100%;box-sizing:border-box;min-height:38px;margin:0;padding:8px 10px;border:1px solid rgba(100,116,139,.38);border-radius:6px;background:var(--background-color-high,#fff);color:inherit;font:inherit;line-height:1.4;box-shadow:none}',
	'.wm-modal input[type=text]:focus,.wm-modal input[type=password]:focus,.wm-modal select:focus{outline:2px solid rgba(59,130,246,.22);border-color:#3b82f6}',
	'.wm-modal .wm-field-help{margin-top:5px;font-size:12px;line-height:1.45;opacity:.68}',
	'.wm-modal .wm-check-group{display:flex;flex-wrap:wrap;gap:10px 24px;padding-top:7px}',
	'.wm-modal .wm-check{display:inline-flex;align-items:center;gap:8px;margin:0;font-weight:500;color:inherit;cursor:pointer}',
	'.wm-modal .wm-check input[type=checkbox]{width:16px;height:16px;min-height:0;margin:0;padding:0;flex:none;accent-color:#2563eb}',
	'.wm-modal .wm-static{padding-top:8px;font-weight:600}',
	'.wm-modal .wm-info-strip{margin:2px 0 0;padding:9px 11px;border-radius:6px;background:rgba(127,127,127,.08);font-size:12px;line-height:1.5;opacity:.82}',
	'.wm-modal .wm-dialog-error{margin:14px 0 0;padding:10px 12px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#991b1b;font-size:13px;line-height:1.5}',
	'.wm-modal .wm-warning{margin:0 0 15px;padding:10px 12px;border:1px solid #fcd34d;border-radius:6px;background:#fffbeb;color:#92400e;font-size:13px;line-height:1.5}',
	'.wm-modal .wm-scan-summary{margin:0 0 14px;font-size:13px;line-height:1.55}',
	'.wm-modal .wm-scan-reco{margin:0 0 14px;padding:11px 13px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:13px;line-height:1.55}',
	'.wm-modal .wm-scan-scroll{max-height:260px;overflow:auto;border:1px solid rgba(100,116,139,.22);border-radius:6px;margin-bottom:14px}',
	'.wm-modal .wm-scan-table{width:100%;border-collapse:collapse;font-size:13px}',
	'.wm-modal .wm-scan-table th,.wm-modal .wm-scan-table td{padding:7px 9px;text-align:left;border-bottom:1px solid rgba(100,116,139,.16);vertical-align:middle}',
	'.wm-modal .wm-scan-table th{font-size:12px;font-weight:600;opacity:.7}',
	'.wm-modal .wm-scan-table tr:last-child td{border-bottom:0}',
	'.wm-modal .wm-rec-badge{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;background:#047857;color:#fff;font-size:11px;font-weight:600}',
	'.wm-modal .wm-scan-heading{font-weight:600;margin:0 0 7px}',
	'.wm-modal .wm-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid rgba(100,116,139,.18)}',
	'@media(max-width:720px){.wm-page .wm-summary{grid-template-columns:1fr}.wm-modal .wm-field{grid-template-columns:1fr;gap:5px}.wm-modal .wm-field-label{padding-top:0}.wm-modal .wm-modal-actions{flex-direction:column-reverse}.wm-modal .wm-modal-actions .btn{width:100%;min-height:38px}}'
].join('\n');

const ENCRYPTIONS = [
	[ 'psk2', 'WPA2-PSK' ],
	[ 'sae-mixed', 'WPA2/WPA3 兼容' ],
	[ 'sae', 'WPA3-SAE' ],
	[ 'psk-mixed', 'WPA/WPA2-PSK' ],
	[ 'none', '开放（无密码）' ]
];

function encLabel(v) {
	for (let i = 0; i < ENCRYPTIONS.length; i++)
		if (ENCRYPTIONS[i][0] === v) return ENCRYPTIONS[i][1];
	return v || '未知';
}

function optionEl(value, label, selected) {
	return E('option', { value: value, selected: selected ? 'selected' : null }, label);
}

function checkedAttr(value) {
	return value ? 'checked' : null;
}

function ssidError(value) {
	const bytes = new TextEncoder().encode(value || '').length;
	if (bytes < 1 || bytes > 32) return 'SSID 长度必须为 1–32 字节';
	for (let i = 0; i < (value || '').length; i++) {
		const c = value.charCodeAt(i);
		if (c < 32 || c === 127) return 'SSID 不能包含控制字符';
	}
	return '';
}

function keyError(value) {
	if (value.length < 8 || value.length > 63 || !/^[ -~]+$/.test(value))
		return '密码须为 8–63 位可打印 ASCII 字符';
	return '';
}

function channelSupportsWidth(ch, width) {
	const flags = ch?.flags || [];
	if (width === 40) return !(flags.includes('no_ht40+') && flags.includes('no_ht40-'));
	if (width === 80) return !flags.includes('no_80mhz');
	if (width === 160) return !flags.includes('no_160mhz');
	return true;
}

function channelDisplay(value) {
	return value == null || value === '' || value === 'auto' ? '自动' : String(value);
}

function modeLabelFor(radio, caps) {
	const found = (caps?.modes || []).find(m => m.id === radio.mode);
	return found?.label || radio.mode || radio.htmode || '未配置';
}

function radioLabel(data, name) {
	const r = data.radios.find(x => x.name === name);
	if (!r) return name;
	const band = r.band === '2g' ? '2.4 GHz' : r.band === '5g' ? '5 GHz' : (r.band || '未知频段');
	return `${name} · ${band}`;
}

function bandLabel(band) {
	return band === '2g' ? '2.4 GHz' : band === '5g' ? '5 GHz' : (band || '未知频段');
}

function field(title, input, help) {
	return E('div', { class: 'wm-field' }, [
		E('label', { class: 'wm-field-label' }, title),
		E('div', { class: 'wm-field-control' }, [
			input,
			help ? E('div', { class: 'wm-field-help' }, help) : null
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

return view.extend({
	load: async function() {
		return await this.fetchData();
	},

	fetchData: async function() {
		const [status, radiosRes, interfacesRes, networksRes] = await Promise.all([
			callStatus(), callRadios(), callInterfaces(), callNetworks()
		]);
		const caps = {};
		const radios = radiosRes.radios || [];
		await Promise.all(radios.map(async (radio) => {
			try {
				caps[radio.name] = await callCapabilities(radio.name);
			}
			catch (e) {
				caps[radio.name] = { ok: false, error: e.message || String(e) };
			}
		}));
		if (status.task) {
			this.taskDeadline = status.task.deadline;
		}
		return {
			status: status,
			radios: radios,
			interfaces: interfacesRes.interfaces || [],
			networks: networksRes.networks || [],
			caps: caps
		};
	},

	render: function(data) {
		this.data = data;
		this.notice = '';
		this.error = '';
		this.refreshing = false;
		this.root = E('div', { class: 'wm-page' }, [
			E('style', { type: 'text/css' }, STYLE),
			E('div', { class: 'wm-body' })
		]);
		this.paint();
		this.timer = window.setInterval(() => this.tick(), 1000);
		return this.root;
	},

	paint: function() {
		dom.content(this.root.querySelector('.wm-body'), this.content());
	},

	interfaceCount: function(radioName) {
		return (this.data?.interfaces || []).filter(it => it.device === radioName).length;
	},

	radioApLimit: function(radio) {
		return (this.data?.caps?.[radio.name]?.max_ap_interfaces) ?? 16;
	},

	canAddInterface: function() {
		return (this.data?.radios || []).some(r => this.interfaceCount(r.name) < this.radioApLimit(r));
	},

	content: function() {
		const data = this.data || { status: {}, radios: [], interfaces: [], networks: [], caps: {} };
		const status = data.status || {};
		const task = status.task || null;
		let stations = 0;
		for (const it of data.interfaces)
			stations += it.runtime?.stations || 0;
		const enabled = data.interfaces.filter(x => !x.disabled).length;
		const allowed = data.networks.filter(x => x.eligibility === 'allow');
		const denied = data.networks.filter(x => x.eligibility !== 'allow');

		return [
			E('div', { class: 'wm-head' }, [
				E('div', {}, [
					E('h2', {}, 'Wi-Fi Manager'),
					E('div', { class: 'wm-muted' }, '在 LuCI 中管理 Radio 与 Wi-Fi 接口；配置应用后需要确认或回滚。')
				]),
				E('button', {
					class: 'btn cbi-button cbi-button-action',
					disabled: (this.loading || this.refreshing) ? 'disabled' : null,
					click: () => this.refresh()
				}, '刷新')
			]),
			this.notice ? E('div', { class: 'alert-message success' }, this.notice) : null,
			this.error ? E('div', { class: 'alert-message error' }, this.error) : null,
			!status.ok ? E('div', { class: 'alert-message warning' }, [
				E('strong', {}, '无线运行状态不可用：'),
				status.error || 'network.wireless status 没有返回数据'
			]) : null,
			task ? this.renderTask(task) : null,
			E('div', { class: 'wm-summary' }, [
				E('div', { class: 'wm-stat' }, [ E('b', {}, String(data.radios.length)), '物理 Radio' ]),
				E('div', { class: 'wm-stat' }, [ E('b', {}, `${enabled} / ${data.interfaces.length}`), '已启用接口' ]),
				E('div', { class: 'wm-stat' }, [ E('b', {}, String(stations)), '已连接终端' ])
			]),
			E('div', { class: 'cbi-section' }, [
				E('div', { class: 'wm-head' }, [
					E('h3', {}, 'Radio'),
					E('div', { class: 'wm-muted' }, '支持修改信道、带宽和启停；其他驱动能力只读展示。')
				]),
				E('div', { class: 'wm-grid' }, data.radios.map(r => this.renderRadio(r)))
			]),
			E('div', { class: 'cbi-section' }, [
				E('div', { class: 'wm-head' }, [
					E('h3', {}, 'Wi-Fi 接口'),
					E('button', {
						class: 'btn cbi-button cbi-button-add',
						disabled: (task || !this.canAddInterface()) ? 'disabled' : null,
						title: !this.canAddInterface() ? '所有 Radio 均已达到接口数量上限' : null,
						click: () => this.openInterfaceDialog(null)
					}, '新建 Wi-Fi 接口')
				]),
				this.renderInterfaces(data.interfaces, allowed, denied, task),
				E('div', { class: 'wm-note' }, [
					'仅可关联已存在且判定为允许 AP 接入的 Network；本页面不会创建 Bridge、VLAN、DHCP 或防火墙规则。',
					denied.length ? ` 当前不可选：${denied.map(n => n.name).join('、')}。` : ''
				])
			]),
			E('div', { class: 'wm-note' }, '同一任务应用期间禁止其他写入。确认超时或点击回滚会恢复修改前的无线配置。')
		];
	},

	renderTask: function(task) {
		const remain = task.remaining != null ? task.remaining : Math.max(0, (task.deadline || 0) - Math.floor(Date.now() / 1000));
		this.taskAnchor = { id: task.id, remaining: remain, at: Date.now() };
		const pending = task.phase === 'pending_confirm';
		return E('div', { class: 'wm-task' }, [
			E('div', {}, [
				E('strong', { class: 'wm-task-title' }, pending ? '新配置已生效，请确认保留' : (task.phase === 'conflict' ? '配置冲突，自动恢复已停止' : '配置恢复异常')),
				E('div', { class: 'wm-task-desc' }, pending
					? [ '剩余 ', E('span', { class: 'wm-countdown' }, String(remain)), ' 秒。确认后保留本次修改；不操作或点击“立即回滚”将恢复修改前的配置。' ]
					: (task.error || '请检查无线配置。'))
			]),
			pending ? E('div', { class: 'wm-actions' }, [
				E('button', {
					class: 'btn cbi-button cbi-button-apply important',
					click: () => this.confirmTask(task.id)
				}, '确认保留'),
				E('button', {
					class: 'btn cbi-button cbi-button-reset',
					click: () => this.rollbackTask(task.id)
				}, '立即回滚')
			]) : null
		]);
	},

	renderRadio: function(r) {
		const runtime = r.runtime || {};
		const caps = (this.data.caps || {})[r.name] || {};
		const info = caps.info || {};
		const up = runtime.up === true && runtime.pending !== true;
		const actualChannel = caps.ok && info.channel != null ? info.channel : runtime.channel;
		return E('div', { class: 'wm-card' }, [
			E('div', { class: 'wm-card-head' }, [
				E('div', {}, [
					E('div', { class: 'wm-title' }, r.name),
					E('div', { class: 'wm-muted' }, `${bandLabel(r.band)} · ${channelDisplay(r.channel)} 信道 · ${modeLabelFor(r, caps)} · ${r.width ?? 20} MHz`)
				]),
				E('span', { class: 'wm-badge ' + (r.disabled ? 'off' : up ? 'ok' : 'err') }, r.disabled ? '已禁用' : up ? '运行中' : '未运行')
			]),
			E('div', { class: 'wm-grid2' }, [
				E('div', { class: 'wm-kv' }, [ E('div', { class: 'k' }, '硬件'), E('div', { class: 'v' }, info.hardware?.name || '未知') ]),
				E('div', { class: 'wm-kv' }, [ E('div', { class: 'k' }, '信道（配置 / 实际）'), E('div', { class: 'v' }, `${channelDisplay(r.channel)} / ${actualChannel ?? '—'}`) ]),
				E('div', { class: 'wm-kv' }, [ E('div', { class: 'k' }, 'SSID / 接口数量'), E('div', { class: 'v' }, `${(r.interfaces || []).length} / ${caps.max_ap_interfaces ?? 16}`) ]),
				E('div', { class: 'wm-kv' }, [ E('div', { class: 'k' }, '当前功率 / 地区码'), E('div', { class: 'v' }, `${info.txpower ?? '—'} dBm / ${info.country || '—'}`) ])
			]),
			E('div', { class: 'wm-muted' }, caps.ok
				? `可选模式：${(caps.modes || []).map(m => m.label).join(' / ') || '未知'}；可用信道 ${((caps.channels || []).filter(c => !c.restricted)).length} 个（含 DFS ${((caps.channels || []).filter(c => !c.restricted && c.dfs)).length} 个）。`
				: `驱动能力不可用：${caps.error || '未读取'}`),
			E('div', { class: 'wm-actions', style: 'margin-top:10px' }, [
				E('button', {
					class: 'btn cbi-button cbi-button-action',
					disabled: this.data.status?.task ? 'disabled' : null,
					click: () => this.scanRadio(r)
				}, '扫描信道'),
				E('button', {
					class: 'btn cbi-button cbi-button-edit',
					disabled: this.data.status?.task ? 'disabled' : null,
					click: () => this.openRadioDialog(r)
				}, '修改 Radio')
			])
		]);
	},

	renderInterfaces: function(interfaces, allowed, denied, task) {
		if (!interfaces.length)
			return E('p', { class: 'wm-muted' }, '没有 Wi-Fi 接口。');
		return E('div', { class: 'wm-table-wrap' }, E('table', { class: 'table wm-table' }, [
			E('thead', {}, E('tr', { class: 'tr' }, [
				E('th', {}, 'SSID'), E('th', {}, 'Radio'), E('th', {}, 'Network'),
				E('th', {}, '安全'), E('th', {}, '运行状态'), E('th', {}, '终端'), E('th', {}, '操作')
			])),
			E('tbody', {}, interfaces.map(it => {
				const rt = it.runtime || {};
				return E('tr', { class: 'tr' }, [
					E('td', {}, [
						E('strong', {}, it.ssid || '（空）'),
						E('div', { class: 'wm-sub' }, `${it.section}${it.hidden ? ' · 隐藏' : ''}`)
					]),
					E('td', {}, radioLabel(this.data, it.device)),
					E('td', {}, (it.network || []).join(', ') || '未关联'),
					E('td', {}, encLabel(it.encryption)),
					E('td', {}, [
						E('span', { class: 'wm-badge ' + (it.disabled ? 'off' : it.runtime ? 'ok' : 'err') }, it.disabled ? '已禁用' : it.runtime ? '运行中' : '未运行'),
						rt.ifname ? E('div', { class: 'wm-sub' }, rt.ifname) : null
					]),
					E('td', {}, String(rt.stations ?? '—')),
					E('td', {}, E('div', { class: 'wm-actions' }, [
						E('button', {
							class: 'btn cbi-button cbi-button-edit', disabled: task ? 'disabled' : null,
							click: () => this.openInterfaceDialog(it)
						}, '编辑'),
						E('button', {
							class: 'btn cbi-button cbi-button-apply', disabled: task ? 'disabled' : null,
							click: () => this.toggleInterface(it)
						}, it.disabled ? '启用' : '禁用'),
						E('button', {
							class: 'btn cbi-button cbi-button-remove', disabled: task ? 'disabled' : null,
							click: () => this.deleteInterface(it)
						}, '删除')
					]))
				]);
			}))
		]));
	},

	startBusy: function(label) {
		this.loading = true;
		ui.showModal(label, [ E('p', { class: 'spinner' }, '正在应用配置并验证运行状态…') ]);
	},

	stopBusy: function() {
		this.loading = false;
		ui.hideModal();
	},

	refresh: async function() {
		if (this.refreshing) return;
		this.refreshing = true;
		try {
			this.data = await this.fetchData();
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

	handleResult: async function(res, successText) {
		this.stopBusy();
		if (!res || res.ok === false) {
			this.error = res?.error || '操作失败';
			this.notice = '';
			await this.refresh();
			return false;
		}
		this.error = '';
		this.notice = res.status === 'pending_confirm' ? '' : (successText || '操作成功。');
		await this.refresh();
		return true;
	},

	confirmTask: async function(id) {
		this.startBusy('确认配置');
		try {
			let res = await callConfirm(id);
			await this.handleResult(res, '配置已确认保留。');
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
	},

	rollbackTask: async function(id) {
		this.startBusy('回滚配置');
		try {
			let res = await callRollback(id);
			await this.handleResult(res, '配置已回滚到修改前状态。');
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
	},

	openRadioDialog: function(r, overrides) {
		const caps = (this.data.caps || {})[r.name] || {};
		const band = r.band || caps.band || null;
		let modes = Array.isArray(caps.modes) ? caps.modes.slice() : [];

		if (!modes.length)
			modes = [ { id: r.mode || 'legacy', label: r.mode || r.htmode || '当前配置', widths: [ r.width || 20 ] } ];

		const currentMode = modes.some(m => m.id === r.mode) ? r.mode : modes[0].id;
		const currentWidth = r.width || 20;
		const currentChannel = overrides?.channel ?? (r.channel == null || r.channel === '' || r.channel === 'auto' ? 'auto' : String(r.channel));
		const channelList = [ { value: 'auto', label: '自动（由系统选择）' } ];

		for (const c of (caps.channels || [])) {
			if (c.restricted)
				continue;

			channelList.push({ value: String(c.channel), label: `${c.channel}（${c.mhz} MHz）${c.dfs ? ' · DFS' : ''}` });
		}

		if (currentChannel !== 'auto' && !channelList.some(o => o.value === currentChannel)) {
			const cc = (caps.channels || []).find(c => String(c.channel) === currentChannel);
			channelList.push({ value: currentChannel, label: `${currentChannel}${cc?.dfs ? '（DFS）' : ''}（当前）` });
		}

		const channelSel = E('select', { class: 'cbi-input-select' }, channelList.map(o =>
			optionEl(o.value, o.label, o.value === currentChannel)));
		const modeSel = E('select', { class: 'cbi-input-select' }, modes.map(m =>
			optionEl(m.id, m.label, m.id === currentMode)));
		const widthSel = E('select', { class: 'cbi-input-select' });

		const initialPower = r.txpower != null && r.txpower !== '' ? Number(r.txpower)
			: (caps.info?.txpower != null ? Number(caps.info.txpower) : null);
		let powerValues = (caps.txpowers || []).map(Number);

		if (initialPower != null && !powerValues.includes(initialPower))
			powerValues.push(initialPower);

		powerValues.sort((a, b) => b - a);
		const maxPower = powerValues.length ? Math.max(...powerValues) : null;
		let powerSel;

		if (powerValues.length) {
			powerSel = E('select', { class: 'cbi-input-select' }, powerValues.map(v =>
				optionEl(String(v), `${v} dBm${v === maxPower ? '（最大）' : ''}`, v === initialPower)));

			if (initialPower == null) {
				powerSel.insertBefore(optionEl('', '保持当前设置', true), powerSel.firstChild);
				powerSel.value = '';
			}
		}
		else
			powerSel = E('select', { class: 'cbi-input-select' }, [ optionEl('', '驱动未提供功率列表', true) ]);

		const initialCountry = r.country || caps.info?.country || '00';
		let countryCodes = (caps.countries || []).filter(code => code !== '00');

		if (initialCountry === '00')
			countryCodes.unshift('00');

		if (!countryCodes.includes(initialCountry))
			countryCodes.unshift(initialCountry);

		if (!countryCodes.length)
			countryCodes = [ initialCountry ];

		const countrySel = E('select', { class: 'cbi-input-select' }, countryCodes.map(code =>
			optionEl(code, code === '00' ? '00 · 驱动默认（世界）' : `${code} · ${caps.country_names?.[code] || '未知地区'}`, code === initialCountry)));

		function selectedMode() {
			return modes.find(m => m.id === modeSel.value) || modes[0];
		}

		function selectedChannel() {
			if (channelSel.value === 'auto')
				return null;

			return (caps.channels || []).find(c => String(c.channel) === channelSel.value) || null;
		}

		const warningNode = E('div', { class: 'wm-warning', style: 'display:none' });

		function syncWarning() {
			const ch = selectedChannel();
			const width = Number(widthSel.value);
			let message = '';

			if (ch?.dfs)
				message = '所选信道为 DFS（雷达检测）信道：需要当前国家/地区允许；应用过程中 Radio 可能短暂不可用。若驱动或监管域不接受，会自动回滚。';
			else if (width === 160)
				message = '160 MHz 通信会占用 DFS 频谱（即使主信道不是 DFS），可能触发雷达检测或占用更多 DFS 频段；不可用时会自动回滚。';

			warningNode.textContent = message;
			warningNode.style.display = message ? 'block' : 'none';
		}

		function refreshWidths(keep) {
			const mode = selectedMode();
			const ch = selectedChannel();
			let allowed = (mode.widths || []).filter(w => !ch || channelSupportsWidth(ch, w));

			if (!allowed.length)
				allowed = [ 20 ];

			const target = keep || widthSel.value;
			widthSel.replaceChildren(...allowed.map(w =>
				optionEl(String(w), `${w} MHz`, String(w) === String(target))));

			if (!allowed.map(String).includes(widthSel.value))
				widthSel.value = String(allowed[0]);

			syncWarning();
		}

		refreshWidths(currentWidth);
		channelSel.addEventListener('change', () => refreshWidths(widthSel.value));
		modeSel.addEventListener('change', () => refreshWidths(widthSel.value));
		widthSel.addEventListener('change', syncWarning);

		const disabledCb = E('input', { type: 'checkbox', checked: checkedAttr(!!r.disabled) });
		const errorNode = E('div', { class: 'wm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'wm-form wm-modal' }, [
			E('div', { class: 'wm-modal-intro' }, [
				E('div', {}, `修改 ${r.name} 会重新加载无线服务，关联客户端可能短暂断开。`),
				E('div', {}, '应用后需要在倒计时内确认保留，否则自动回滚。')
			]),
			field('工作频率', E('div', { class: 'wm-static' }, bandLabel(band) + '（当前 Radio 硬件固定）')),
			field('无线模式', modeSel, '选择该频段支持的 Wi-Fi 协议代际，显示标签包含向下兼容模式。'),
			field('信道', channelSel, '自动由系统选择可用信道；带 DFS 标记的信道需要监管域允许，可能等待雷达检测。'),
			field('通信宽度', widthSel, '选项随无线模式和信道能力变化。160 MHz 可能使用 DFS 频率。'),
			warningNode,
			field('发射功率', powerSel, '来自 iwinfo txpowerlist；应用后校验驱动实际功率，未生效会自动回滚。'),
			field('国家/地区', countrySel, '会影响可用信道、发射功率与 DFS；应用后校验驱动回报。默认 00 仅在未显式设置时显示，不能从具体国家切回。'),
			field('启停', E('label', { class: 'wm-check' }, [ disabledCb, '禁用此 Radio' ])),
			E('div', { class: 'wm-info-strip' }, `当前驱动信息：${caps.ok ? `${caps.info?.hardware?.name || '未知硬件'}，功率 ${caps.info?.txpower ?? '—'} dBm，地区码 ${caps.info?.country || '—'}` : (caps.error || '不可用')}`),
			errorNode,
			E('div', { class: 'wm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						this.startBusy('应用 Radio 配置');
						try {
							let channelValue = channelSel.value === 'auto' ? 0 : Number(channelSel.value);
							let selectedPower = powerSel.value === '' ? null : Number(powerSel.value);
							let txpowerChanged = selectedPower !== initialPower && selectedPower != null;
							let countryChanged = countrySel.value !== initialCountry;
							let baseArgs = [ r.name, this.data.status.revision, channelValue, modeSel.value, Number(widthSel.value), !!disabledCb.checked ];
							let res;
							if (txpowerChanged && countryChanged)
								res = await callSetRadioAll(...baseArgs, selectedPower, countrySel.value);
							else if (txpowerChanged)
								res = await callSetRadioTx(...baseArgs, selectedPower);
							else if (countryChanged)
								res = await callSetRadioCountry(...baseArgs, countrySel.value);
							else
								res = await callSetRadio(...baseArgs);
							if (!res.ok) {
								this.stopBusy();
								showDialogError(errorNode, res.error);
								ui.showModal('修改 Radio 配置', body);
								return;
							}
							ui.hideModal();
							await this.handleResult(res);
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
		ui.showModal('修改 Radio 配置', body);
	},

	scanRadio: function(r) {
		ui.showModal('扫描周边信道 — ' + r.name, [
			E('div', { class: 'wm-modal' }, [ E('p', { class: 'spinner' }, '正在扫描周边 Wi-Fi，请稍候…') ])
		]);

		callScanNearby(r.name).then((res) => {
			if (!res || res.ok !== true) {
				let message = res?.error || '扫描失败';
				ui.showModal('信道扫描失败', [
					E('div', { class: 'wm-modal' }, [
						E('div', { class: 'wm-dialog-error', style: 'display:block' }, message),
						E('div', { class: 'wm-modal-actions' }, [
							E('button', { class: 'btn', click: () => ui.hideModal() }, '关闭')
						])
					])
				]);
				return;
			}
			this.showScanResult(r, res);
		}).catch((e) => {
			ui.showModal('信道扫描失败', [
				E('div', { class: 'wm-modal' }, [
					E('div', { class: 'wm-dialog-error', style: 'display:block' }, e.message || String(e)),
					E('div', { class: 'wm-modal-actions' }, [
						E('button', { class: 'btn', click: () => ui.hideModal() }, '关闭')
					])
				])
			]);
		});
	},

	showScanResult: function(r, res) {
		const caps = (this.data.caps || {})[r.name] || {};
		const width = r.width || 20;
		const bandNum = r.band === '2g' ? 2 : r.band === '5g' ? 5 : r.band === '6g' ? 6 : null;
		const neighbors = (res.results || []).filter(n => bandNum == null || n.band == null || Number(n.band) === bandNum);
		const candidates = (caps.channels || []).filter(c => !c.restricted && !c.dfs && channelSupportsWidth(c, width));
		const scored = candidates.map(c => {
			let score = 0;
			let primary = 0;

			for (const n of neighbors) {
				const nfreq = Number(n.mhz);
				const nwidth = Number(n.width) || 20;

				if (!Number.isFinite(nfreq) || !Number.isFinite(c.mhz))
					continue;

				const overlap = Math.min(c.mhz + width / 2, nfreq + nwidth / 2) - Math.max(c.mhz - width / 2, nfreq - nwidth / 2);

				if (overlap > 0) {
					const weight = Math.pow(10, ((Number(n.signal) || -100) + 100) / 20);
					score += (overlap / width) * weight;

					if (Number(n.channel) === Number(c.channel))
						primary++;
				}
			}

			return { channel: c.channel, mhz: c.mhz, score: Number(score.toFixed(2)), primary };
		}).sort((a, b) => a.score - b.score || a.channel - b.channel);

		const best = scored[0] || null;
		const neighborRows = neighbors.slice().sort((a, b) => (Number(b.signal) || -200) - (Number(a.signal) || -200)).map(n =>
			E('tr', {}, [
				E('td', {}, n.ssid || '（隐藏）'),
				E('td', {}, String(n.channel ?? '—')),
				E('td', {}, n.signal != null ? `${n.signal} dBm` : '—'),
				E('td', {}, `${n.width || 20} MHz`)
			]));
		const candidateRows = scored.slice(0, 6).map((c, index) =>
			E('tr', {}, [
				E('td', {}, [ String(c.channel), index === 0 ? E('span', { class: 'wm-rec-badge' }, '推荐') : null ]),
				E('td', {}, `${c.mhz} MHz`),
				E('td', {}, String(c.primary)),
				E('td', {}, String(c.score))
			]));

		const body = E('div', { class: 'wm-modal' }, [
			E('div', { class: 'wm-scan-summary' }, `在 ${r.name}（${res.ifname}）上发现 ${neighbors.length} 个邻近 BSSID。以下推荐基于当前通信宽度 ${width} MHz，按频谱重叠和信号强度加权评分，分数越低越好；扫描可能让无线短暂受影响。`),
			best ? E('div', { class: 'wm-scan-reco' }, [
				'推荐信道：', E('strong', {}, String(best.channel)),
				`（${best.mhz} MHz）。相对干扰分 ${best.score}，同主信道邻居 ${best.primary} 个。`
			]) : E('div', { class: 'wm-warning' }, '当前没有可推荐的非 DFS 信道；请检查能力列表或当前宽度。'),
			E('div', { class: 'wm-scan-heading' }, '候选信道'),
			candidateRows.length ? E('div', { class: 'wm-scan-scroll' }, E('table', { class: 'wm-scan-table' }, [
				E('thead', {}, E('tr', {}, [ E('th', {}, '信道'), E('th', {}, '频率'), E('th', {}, '同主信道邻居'), E('th', {}, '干扰分') ])),
				E('tbody', {}, candidateRows)
			])) : E('p', {}, '没有候选信道。'),
			E('div', { class: 'wm-scan-heading', style: 'margin-top:14px' }, `周边 Wi-Fi（${neighbors.length}）`),
			neighborRows.length ? E('div', { class: 'wm-scan-scroll' }, E('table', { class: 'wm-scan-table' }, [
				E('thead', {}, E('tr', {}, [ E('th', {}, 'SSID'), E('th', {}, '信道'), E('th', {}, '信号'), E('th', {}, '宽度') ])),
				E('tbody', {}, neighborRows)
			])) : E('p', {}, '没有扫描到周边 Wi-Fi。'),
			E('div', { class: 'wm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '关闭'),
				E('button', { class: 'btn', click: () => this.scanRadio(r) }, '重新扫描'),
				best ? E('button', {
					class: 'btn cbi-button-action important',
					click: () => {
						ui.hideModal();
						this.openRadioDialog(r, { channel: String(best.channel) });
					}
				}, '采用推荐信道') : null
			])
		]);

		ui.showModal('信道扫描 — ' + r.name, body);
	},

	openInterfaceDialog: function(existing) {
		const eligible = this.data.networks.filter(n => n.eligibility === 'allow');
		const isEdit = !!existing;
		const currentNetwork = existing ? (existing.network?.[0] || existing.network || '') : '';
		if (isEdit && currentNetwork && !eligible.some(n => n.name === currentNetwork)) {
			const n = this.data.networks.find(x => x.name === currentNetwork);
			if (n) eligible.unshift(n);
		}
		let defaultDevice = existing?.device;

		if (!defaultDevice) {
			defaultDevice = this.data.radios.find(r => !r.disabled && this.interfaceCount(r.name) < this.radioApLimit(r))?.name
				|| this.data.radios.find(r => this.interfaceCount(r.name) < this.radioApLimit(r))?.name
				|| this.data.radios[0]?.name || '';
		}

		let defaultNetwork = currentNetwork || (eligible.find(n => n.name === 'lan')?.name) || eligible[0]?.name || '';
		let defaultEnc = existing?.encryption || 'psk2';

		const deviceSel = E('select', { class: 'cbi-input-select' }, this.data.radios.map(r => {
			const count = this.interfaceCount(r.name);
			const limit = this.radioApLimit(r);
			const full = count >= limit;
			const isCurrent = existing?.device === r.name;

			return E('option', {
				value: r.name,
				selected: r.name === defaultDevice ? 'selected' : null,
				disabled: full && !isCurrent ? 'disabled' : null
			}, `${radioLabel(this.data, r.name)} · ${count}/${limit}${full ? '（已满）' : ''}`);
		}));
		const ssidInput = E('input', { type: 'text', class: 'cbi-input-text', value: existing?.ssid || '', maxlength: '32', autocomplete: 'off' });
		const networkSel = E('select', { class: 'cbi-input-select' }, eligible.map(n =>
			optionEl(n.name, `${n.name}（${n.proto || '—'} / ${n.device || '无设备'}）`, n.name === defaultNetwork)));
		const encSel = E('select', { class: 'cbi-input-select' }, ENCRYPTIONS.map(([v, label]) =>
			optionEl(v, label, v === defaultEnc)));
		const keyInput = E('input', { type: 'password', class: 'cbi-input-password', value: '', autocomplete: 'new-password' });
		const keyField = field('Wi-Fi 密码', keyInput, isEdit ? '留空保持不变；长度为 8–63 位可打印 ASCII 字符。' : '8–63 位可打印 ASCII 字符；加密方式为 none 时可留空。');
		encSel.addEventListener('change', () => { keyField.style.display = encSel.value === 'none' ? 'none' : ''; });
		keyField.style.display = encSel.value === 'none' ? 'none' : '';
		const hiddenCb = E('input', { type: 'checkbox', checked: checkedAttr(!!existing?.hidden) });
		const disabledCb = E('input', { type: 'checkbox', checked: checkedAttr(!!existing?.disabled) });
		const errorNode = E('div', { class: 'wm-dialog-error', style: 'display:none' });

		const body = E('div', { class: 'wm-form wm-modal' }, [
			E('div', { class: 'wm-modal-intro' }, [
				E('div', {}, isEdit ? '留空密码表示保持原密码不变。' : '新接口只允许关联已有且判定可用的 Network。'),
				E('div', {}, '应用后需要在倒计时内确认保留，否则自动回滚。')
			]),
			field('所属 Radio', deviceSel, `每个 Radio 最多配置 ${this.data.caps?.[defaultDevice]?.max_ap_interfaces ?? 16} 个 Wi-Fi Interface（含禁用）；达到上限后需先删除不需要的 SSID。`),
			field('Wi-Fi 名称（SSID）', ssidInput, '1–32 字节，支持中文。'),
			field('关联 Network', networkSel, '仅列出 allow 的 Network。'),
			field('加密方式', encSel),
			keyField,
			field('选项', E('div', { class: 'wm-check-group' }, [
				E('label', { class: 'wm-check' }, [ hiddenCb, '隐藏 SSID' ]),
				E('label', { class: 'wm-check' }, [ disabledCb, '暂不启用' ])
			])),
			errorNode,
			E('div', { class: 'wm-modal-actions' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'),
				E('button', {
					class: 'btn cbi-button-action important',
					click: async () => {
						hideDialogError(errorNode);
						const encrypted = encSel.value !== 'none';
						const sErr = ssidError(ssidInput.value);
						if (sErr) {
							showDialogError(errorNode, sErr);
							return;
						}
						if (encrypted && !isEdit && !keyInput.value) {
							showDialogError(errorNode, '请设置 Wi-Fi 密码');
							return;
						}
						if (encrypted && keyInput.value) {
							const kErr = keyError(keyInput.value);
							if (kErr) {
								showDialogError(errorNode, kErr);
								return;
							}
						}
						this.startBusy(isEdit ? '保存 Wi-Fi 接口' : '创建 Wi-Fi 接口');
						try {
							let res;
							if (isEdit) {
								res = await callUpdateInterface(existing.section, this.data.status.revision, deviceSel.value, ssidInput.value, networkSel.value, encSel.value, keyInput.value, !!hiddenCb.checked, !!disabledCb.checked);
							}
							else {
								res = await callCreateInterface(this.data.status.revision, deviceSel.value, ssidInput.value, networkSel.value, encSel.value, keyInput.value, !!hiddenCb.checked, !!disabledCb.checked);
							}
							if (!res.ok) {
								this.stopBusy();
								showDialogError(errorNode, res.error);
								ui.showModal(isEdit ? '编辑 Wi-Fi 接口' : '新建 Wi-Fi 接口', body);
								return;
							}
							ui.hideModal();
							keyInput.value = '';
							await this.handleResult(res);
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
		ui.showModal(isEdit ? '编辑 Wi-Fi 接口' : '新建 Wi-Fi 接口', body);
	},

	toggleInterface: async function(it) {
		this.startBusy(it.disabled ? '启用接口' : '禁用接口');
		try {
			let res = await callSetInterfaceEnabled(it.section, this.data.status.revision, !!it.disabled);
			await this.handleResult(res, it.disabled ? '接口已启用。' : '接口已禁用。');
		}
		catch (e) {
			this.stopBusy();
			this.error = e.message || String(e);
			await this.refresh();
		}
	},

	deleteInterface: function(it) {
		const body = E('div', {}, [
			E('p', {}, `确认删除 Wi-Fi 接口“${it.ssid || it.section}”？修改会立即应用，并需要确认保留。`),
			E('div', { class: 'right' }, [
				E('button', { class: 'btn', click: () => ui.hideModal() }, '取消'), ' ',
				E('button', {
					class: 'btn cbi-button cbi-button-remove',
					click: async () => {
						this.startBusy('删除 Wi-Fi 接口');
						try {
							let res = await callDeleteInterface(it.section, this.data.status.revision);
							await this.handleResult(res, 'Wi-Fi 接口已删除。');
						}
						catch (e) {
							this.stopBusy();
							this.error = e.message || String(e);
							await this.refresh();
						}
					}
				}, '删除并等待确认')
			])
		]);
		ui.showModal('删除 Wi-Fi 接口', body);
	},

	tick: function() {
		if (!this.root || !this.root.isConnected) return;
		const el = this.root.querySelector('.wm-countdown');
		if (!el) return;
		const task = this.data?.status?.task;
		const anchor = this.taskAnchor;
		if (!task || !anchor || anchor.id !== task.id) return;
		const remain = Math.max(0, anchor.remaining - Math.floor((Date.now() - anchor.at) / 1000));
		el.textContent = String(remain);
		if (remain === 0 && !this.refreshing) this.refresh();
	},

	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
