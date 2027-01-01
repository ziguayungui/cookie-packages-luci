'use strict';
'require view';
'require rpc';
'require ui';

// SPDX-License-Identifier: MIT
const clients = rpc.declare({ object: 'client.manager', method: 'overview' });
const profile = rpc.declare({ object: 'client.manager', method: 'save_profile', params: ['mac', 'alias', 'manufacturer', 'model'] });
const overview = rpc.declare({ object: 'network.manager', method: 'overview' });
const reserve = rpc.declare({ object: 'network.manager', method: 'save_reservation', params: ['section', 'base_revision', 'name', 'mac', 'ip'] });
const release = rpc.declare({ object: 'network.manager', method: 'delete_reservation', params: ['section', 'base_revision'] });
const keep = rpc.declare({ object: 'network.manager', method: 'confirm', params: ['task'] });
const revert = rpc.declare({ object: 'network.manager', method: 'rollback', params: ['task'] });
const states = { online: '在线', recent: '近期活跃', offline: '离线', unknown: '未知' };
const links = { wifi: '无线', wired: '有线', unknown: '未知' };
const text = value => document.createTextNode(String(value == null || value === '' ? '—' : value));
const box = (cls, children) => E('div', { class: cls }, children);
const sub = value => box('cm-sub', [text(value)]);
const actions = (...buttons) => box('cm-actions', buttons);
const close = () => ui.hideModal();
const writable = () => L.hasViewPermission();
const date = stamp => stamp > 0 ? new Date(stamp * 1000).toLocaleString('zh-CN', { hour12: false }) : '—';
const title = c => c.alias || c.hostname || model(c) || vendor(c) || '未命名设备';
const model = c => c.model ? c.model + (c.model_source === 'hostname' ? '（推测）' : '') : '';
const vendor = c => c.vendor ? c.vendor + (c.vendor_source === 'oui' ? '（网卡登记）' : '') : '';
const errorBox = () => E('div', { class: 'cm-error', role: 'alert' });
const networkLink = () => E('a', { href: L.url('admin', 'network', 'network-manager') }, '前往网络管理');

function button(action, label, click, cls = '') {
	return E('button', { type: 'button', 'data-action': action, class: 'cm-btn ' + cls, click }, label);
}

function info(rows) {
	const fields = [];
	for (const [label, value] of rows)
		fields.push(sub(label), box('', [text(value)]));
	return box('cm-info', fields);
}

function check(data) {
	if (!data || data.ok !== true) throw new Error(data && data.error || '未收到有效响应，请刷新重试。');
	return data;
}

function dialog(label, nodes) {
	const body = box('cm cm-dialog', nodes);
	ui.showModal(label, [body]);
	return body;
}

async function run(body, error, fn) {
	if (body.hasAttribute('aria-busy')) return;
	body.setAttribute('aria-busy', 'true');
	const controls = body.querySelectorAll('button:not(:disabled), input:not(:disabled)');
	controls.forEach(el => el.disabled = true);
	error.textContent = '';
	try { await fn(); }
	catch (e) { error.textContent = e.message || '操作失败，请刷新重试。'; }
	finally {
		body.removeAttribute('aria-busy');
		controls.forEach(el => el.disabled = false);
	}
}

const samplePeriod = 5000;
const sampleLimit = 3 * samplePeriod;
const sourceLabel = c => c.traffic && c.traffic.source === 'port' ? '端口合计' :
	c.traffic && c.traffic.source === 'station' ? '无线单终端' : '暂无计数';
const typeOrigin = c => c.type_source === 'user' ? '根据手填型号推测' : c.type_source === 'hostname' ? '根据主机名推测' : '';

function validSample(t) {
	return t && ['station', 'port'].includes(t.source) && t.id && Number.isSafeInteger(t.sampled_ms) && t.sampled_ms >= 0 &&
		[t.rx_bytes, t.tx_bytes].every(v => typeof v === 'string' && /^[0-9]{1,20}$/.test(v));
}

function speed(bytes, ms) {
	let value = Number(bytes) * 1000 / ms;
	if (value > 0 && value < 0.1) return '<0.1 B/s';
	const units = ['B/s', 'KB/s', 'MB/s', 'GB/s', 'TB/s'];
	let i = 0;
	while (value >= 1000 && i < units.length - 1) { value /= 1000; i++; }
	return +value.toFixed(value < 100 ? 1 : 0) + ' ' + units[i];
}

function rates(prev, next) {
	if (!validSample(prev) || !validSample(next) || prev.source !== next.source || prev.id !== next.id || typeof BigInt !== 'function') return null;
	const ms = next.sampled_ms - prev.sampled_ms;
	if (ms <= 0 || ms > sampleLimit) return null;
	// Subtract counters as integers before converting the interval delta to Number.
	const rx = BigInt(next.rx_bytes) - BigInt(prev.rx_bytes);
	const tx = BigInt(next.tx_bytes) - BigInt(prev.tx_bytes);
	if (rx < 0 || tx < 0) return null;
	return { up: speed(rx, ms), down: speed(tx, ms) };
}

function rateCell(c) {
	return box('cm-rate', [
		E('span', { class: 'cm-up', title: '上传' }, [text('↑ ' + (c.rate ? c.rate.up : '—'))]),
		E('span', { class: 'cm-down', title: '下载' }, [text('↓ ' + (c.rate ? c.rate.down : '—'))]),
		sub(sourceLabel(c))
	]);
}

function details(c, refresh) {
	const fields = [['alias', '备注', c.alias], ['manufacturer', '厂商', c.manufacturer], ['model', '型号', c.model_override]];
	const inputs = fields.map(([name, label, value]) => {
		const input = E('input', { name, type: 'text', maxlength: 128, autocomplete: 'off', placeholder: label === '备注' ? '例如：客厅电视' : '留空使用识别结果' });
		input.value = value || '';
		return input;
	});
	const rows = [ ['设备状态', states[c.status]], ['设备类型', [c.device_type || '未识别', typeOrigin(c)].filter(Boolean).join(' · ')], ['主机名', c.hostname], ['MAC 地址', c.mac + (c.local_mac ? '（本地管理，可能是随机地址）' : '')], ['IPv4', c.ipv4.join('、')], ['IPv6', c.ipv6.join('、')],
		['固定地址', c.reserved_ip], ['网络', c.network], ['连接方式', links[c.connection]], ['端口', c.port] ];
	if (c.connection === 'wifi') rows.push(['无线网络', c.ssid], ['频段', c.band], ['信号', c.signal == null ? '' : c.signal + ' dBm']);
	rows.push(['上传 / 下载', c.rate ? c.rate.up + ' / ' + c.rate.down : '—'], ['采样来源', sourceLabel(c)]);
	if (c.traffic) rows.push(['统计范围', c.traffic.source === 'port' ? '整个端口，可能包含其他设备及内网流量，不代表本机精确速率。' : '无线单终端链路，包含内网流量。']);
	rows.push(['最近出现', date(c.last_seen)], ['租约到期', date(c.expires)], [c.vendor_source === 'oui' ? '网卡登记单位' : '厂商', c.vendor], ['型号', model(c)]);
	const error = errorBox();
	const save = () => run(body, error, async () => {
		const values = inputs.map(input => input.value.trim());
		values.forEach((value, i) => {
			if (/[\x00-\x1f\x7f]/.test(value) || new TextEncoder().encode(value).length > 128)
				throw new Error(fields[i][1] + '不能包含控制字符，且不能超过 128 字节。');
		});
		check(await profile(c.mac, ...values));
		close();
		await refresh('设备资料已保存');
	});
	const nodes = [sub('详情为打开时的快照，关闭后恢复原采样设置。'), info(rows)];
	if (writable()) {
		nodes.push(E('strong', {}, '编辑设备资料'), sub('每项最多 128 字节。清空厂商或型号可恢复自动识别。'));
		fields.forEach(([, label], i) => nodes.push(E('label', { class: 'cm-field' }, [text(label), inputs[i]])));
	}
	nodes.push(error, actions(button('close', '关闭', close), ...(writable() ? [button('save-profile', '保存资料', save, 'cm-primary')] : [])));
	const body = dialog('设备详情', nodes);
}

function ipv4(ip) {
	return typeof ip === 'string' && ip.split('.').length === 4 && ip.split('.').every(n => /^(0|[1-9]\d{0,2})$/.test(n) && +n <= 255);
}

// Never edit a shared host section, even when a scalar contains several MACs.
function binding(net, c) {
	if (net.task || net.conflict) throw new Error('有网络任务或配置冲突，请先在网络管理中处理。');
	if (!net.revision || !Array.isArray(net.reservations)) throw new Error('无法核对现有固定地址。');
	const normalize = mac => mac.toLowerCase().replace(/[-:.]/g, '');
	const matches = net.reservations.filter(r => r.macs.some(m => m.split(/[\s,;]+/).some(v => normalize(v) === normalize(c.mac))));
	const r = matches[0];
	if (matches.length > 1 || (r && (r.macs.length !== 1 || normalize(r.macs[0]) !== normalize(c.mac) || !r.section || !ipv4(r.ip))))
		throw new Error('此设备使用共享或特殊预留配置，请在网络管理中检查，避免影响其他设备。');
	if ((r ? r.ip : '') !== (c.reserved_ip || '')) throw new Error('固定地址信息不一致，请刷新列表后重试。');
	return r;
}

function verifyTask(net, tx) {
	const t = net.task;
	if (!t || t.id !== tx.task || t.kind !== 'reservation' || t.phase !== 'pending_confirm' || t.target !== tx.target ||
		t.deadline !== tx.deadline || net.revision !== tx.revision || !(t.remaining > 0))
		throw new Error('任务已结束或网络状态已变化，请刷新核对。');
	return t.remaining;
}

async function reservation(c, refresh) {
	const error = errorBox();
	const panel = box('', [sub('正在核对 DHCP 预留配置…')]);
	const body = dialog('固定 IP', [info([['设备', title(c)], ['MAC 地址', c.mac], ['当前 IPv4', c.ipv4.join('、')], ['固定地址', c.reserved_ip]]),
		box('cm-note', '固定 IP 只是 DHCP 地址预留，不会强制绑定。设备可能需要重新连接或续租后才会使用新地址。'), panel, error,
		E('div', { class: 'cm-bar' }, [networkLink(), button('close', '关闭', close)])]);
	let net, r;
	try {
		net = check(await overview());
		r = binding(net, c);
	} catch (e) {
		panel.textContent = '';
		error.textContent = e.message;
		return;
	}
	const input = E('input', { type: 'text', name: 'ip', inputmode: 'decimal', maxlength: 15, placeholder: '请输入 LAN 网段内的 IPv4 地址' });
	input.value = r ? r.ip : c.ipv4[0] || '';
	function apply(remove) {
		return run(body, error, async () => {
			const ip = remove ? r.ip : input.value.trim();
			if (!ipv4(ip)) throw new Error('请输入有效的 IPv4 地址。');
			if (!remove && r && r.ip === ip) throw new Error('固定地址未改变。');
			const tx = check(await (remove ? release(r.section, net.revision) : reserve(r ? r.section : '', net.revision, r ? r.name : '', c.mac, ip)));
			panel.textContent = '';
			if (!tx.task || tx.kind !== 'reservation' || tx.target !== ip || tx.status !== 'pending_confirm' || !tx.revision || !tx.deadline)
				throw new Error('未能核对本次任务，请到网络管理查看状态。');
			const remain = verifyTask(check(await overview()), tx);
			pending(tx, remain, remove, refresh);
		});
	}
	panel.textContent = '';
	panel.appendChild(E('label', { class: 'cm-field' }, [text('指定 IPv4 地址'), input]));
	for (const ip of c.ipv4.filter(ip => ipv4(ip) && (!r || ip !== r.ip)))
		panel.appendChild(button('use-current', '使用当前 ' + ip, () => { input.value = ip; }));
	const remove = button('delete-reservation', '取消固定', () => {
		panel.replaceChildren(box('cm-note', [text('确定取消 ' + r.ip + ' 的固定地址？续租时可能分配其他地址。')]),
			actions(button('confirm-delete', '确定取消固定', () => apply(true), 'cm-danger')));
	}, 'cm-danger');
	panel.appendChild(actions(...(r ? [remove] : []), button('save-reservation', r ? '修改固定 IP' : '固定 IP', () => apply(false), 'cm-primary')));
}

function pending(tx, remain, remove, refresh) {
	const clock = E('strong', { class: 'cm-clock' });
	const error = errorBox();
	const deadline = Date.now() + remain * 1000;
	const controls = actions(button('rollback', '立即回滚', () => finish(false)), button('confirm', '确认保留', () => finish(true), 'cm-primary'));
	const body = dialog('确认固定地址变更', [box('cm-note', [text((remove ? '取消固定：' : '预留地址：') + tx.target)]),
		clock, sub('请检查网络是否正常。倒计时结束前未确认，系统将自动回滚。'), error, networkLink(), controls]);
	function finish(confirm) {
		return run(body, error, async () => {
			verifyTask(check(await overview()), tx);
			check(await (confirm ? keep(tx.task) : revert(tx.task)));
			clearInterval(timer);
			close();
			await refresh(confirm ? '固定地址变更已确认' : '已回滚固定地址变更');
		});
	}
	function tick() {
		if (!body.isConnected) { clearInterval(timer); return; }
		const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
		clock.textContent = seconds + ' 秒';
		if (!seconds && !body.hasAttribute('aria-busy')) {
			clearInterval(timer);
			clock.textContent = '确认超时';
			controls.replaceChildren(button('refresh', '刷新状态', () => { close(); refresh(); }));
		}
	}
	const timer = setInterval(tick, 1000);
	tick();
}

function row(c, refresh) {
	const identity = [E('strong', {}, [text(title(c))]), box('cm-sub cm-mono', [text(c.mac)])];
	if (c.device_type) identity.push(E('span', { class: 'cm-type', title: typeOrigin(c) }, [text(c.device_type + (typeOrigin(c) ? ' · 推测' : ''))]));
	if (c.local_mac) identity.push(E('span', { class: 'cm-local', title: '本地管理的 MAC 地址，可能是随机地址' }, '本地 MAC'));
	const description = [vendor(c), model(c)].filter(Boolean).join(' · ');
	if (description) identity.push(sub(description));
	const addresses = [box('cm-mono', [text(c.ipv4.join('、') || (c.ipv6.length ? '仅 IPv6' : ''))])];
	if (c.reserved_ip) addresses.push(box('cm-sub cm-fixed', [text('固定 ' + c.reserved_ip)]));
	const connection = c.connection === 'wifi' ? [c.ssid, c.band] : [c.port, c.network];
	return E('div', { class: 'cm-row', 'data-mac': c.mac }, [box('', identity), box('', addresses),
		box('cm-connection', [text(links[c.connection]), sub(connection.filter(Boolean).join(' · '))]),
		rateCell(c), box('cm-state cm-' + c.status, [text(states[c.status])]),
		actions(button('details', '详情', () => details(c, refresh)), ...(writable() ? [button('reservation', '固定 IP', () => reservation(c, refresh))] : []))]);
}

function select(name, all, choices, change) {
	return E('select', { name, 'aria-label': all, change }, [E('option', { value: '' }, all),
		...Object.keys(choices).map(key => E('option', { value: key }, choices[key]))]);
}

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,
	render: function() {
		let data = [], reserved = false, loaded = false;
		let auto = true, sampledAt = null, lastAttempt = 0;
		const toggle = button('toggle-auto', '暂停自动刷新', () => {
			auto = !auto;
			toggle.textContent = auto ? '暂停自动刷新' : '恢复自动刷新';
			toggle.setAttribute('aria-pressed', String(!auto));
			if (auto) refresh();
		});
		toggle.setAttribute('aria-pressed', 'false');
		const metrics = box('cm-metrics');
		const list = box('cm-list');
		const notice = E('div', { class: 'cm-sub', role: 'status' });
		const warning = errorBox();
		const count = box('cm-sub');
		const reload = button('refresh', '刷新', () => refresh());
		const search = E('input', { type: 'search', name: 'search', 'aria-label': '搜索设备', placeholder: '搜索名称、类型、厂商、型号、IP 或 MAC', input: draw });
		const state = select('status', '全部状态', states, () => { reserved = false; draw(); });
		const link = select('connection', '全部连接', links, draw);
		function reset() {
			search.value = state.value = link.value = '';
			reserved = false;
			draw();
		}
		function draw() {
			const query = search.value.trim().toLowerCase();
			const filtered = data.filter(c => (!reserved || c.reserved_ip) && (!state.value || c.status === state.value) &&
				(!link.value || c.connection === link.value) && [c.mac, c.mac.replace(/:/g, ''), c.hostname, c.alias, vendor(c), model(c), c.device_type, typeOrigin(c), c.local_mac ? '本地 MAC' : '', sourceLabel(c), c.ssid, c.port, c.network, c.reserved_ip, ...c.ipv4, ...c.ipv6].join(' ').toLowerCase().includes(query));
			count.textContent = '显示 ' + filtered.length + ' / ' + data.length;
			for (const el of metrics.children)
				el.setAttribute('aria-pressed', String(el.dataset.filter === (reserved ? 'reserved' : state.value)));
			const rows = [box('cm-row cm-head', ['设备', 'IPv4 地址', '接入方式', '上传 / 下载', '状态', '操作'].map(name => E('span', {}, name)))];
			if (filtered.length) filtered.forEach(c => rows.push(row(c, refresh)));
			else rows.push(box('cm-empty', !loaded ? '暂无可用数据' : data.length ? '没有符合条件的设备' : '暂未发现设备'));
			list.replaceChildren(...rows);
		}
		function blocked() {
			const modal = document.querySelector('.cm-dialog');
			return document.hidden || !root.isConnected || document.body.classList.contains('modal-overlay-active') || (modal && modal.getClientRects().length);
		}
		function invalidate() {
			sampledAt = null;
			data.forEach(c => c.rate = null);
		}
		async function refresh(message, background = false) {
			if (reload.disabled) return;
			reload.disabled = true;
			lastAttempt = performance.now();
			if (!background) notice.textContent = '正在读取设备信息…';
			try {
				const response = await clients();
				if (background && (!auto || blocked())) return;
				const result = check(response);
				if (!Array.isArray(result.clients)) throw new Error('设备列表格式异常');
				const now = performance.now();
				const prev = sampledAt !== null && now - sampledAt <= sampleLimit ? new Map(data.map(c => [c.mac, c.traffic])) : new Map();
				sampledAt = now - lastAttempt <= sampleLimit ? now : null;
				data = result.clients.map(c => Object.assign({}, c, { rate: sampledAt === null ? null : rates(prev.get(c.mac), c.traffic) }));
				loaded = true;
				warning.textContent = (result.warnings || []).join('；');
				metrics.replaceChildren(...[['', '全部设备'], ['online', '在线'], ['recent', '近期活跃'], ['reserved', '固定 IP']].map(([filter, label]) => {
					const n = data.filter(c => filter === 'reserved' ? c.reserved_ip : !filter || c.status === filter).length;
					return E('button', { type: 'button', class: 'cm-stat', 'data-filter': filter, click: () => {
						reserved = filter === 'reserved';
						state.value = reserved ? '' : filter;
						draw();
					} }, [text(label), E('strong', {}, [text(n)])]);
				}));
				notice.textContent = (message ? message + ' · ' : '') + '更新于 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
			} catch (e) {
				invalidate();
				warning.textContent = e.message;
				notice.textContent = loaded ? '刷新失败，当前显示上次数据' : '读取失败，请重试';
			} finally {
				reload.disabled = false;
				if (!background || (auto && !blocked())) draw();
			}
		}
		const root = box('cm', [E('link', { rel: 'stylesheet', href: L.resource('view/client-manager/client.css') }),
			box('cm-bar', [box('', [E('h2', { class: 'cm-title' }, '设备管理'), notice]), box('cm-bar', [toggle, reload])]), warning, metrics,
			box('cm-tools', [search, state, link, button('reset', '重置', reset), count]),
			sub('每 5 秒采样，↑ 上传、↓ 下载。端口合计可能包含其他设备和内网流量，不代表单台设备速率；无线为单终端链路。— 表示样本不足或不可用。'), list]);
		const timer = setInterval(() => {
			if (!root.isConnected) { clearInterval(timer); return; }
			if (blocked()) return;
			const now = performance.now();
			if (sampledAt !== null && now - sampledAt > sampleLimit) { invalidate(); draw(); }
			if (auto && now - lastAttempt >= samplePeriod - 50) refresh(null, true);
		}, 1000);
		refresh();
		return root;
	}
});
