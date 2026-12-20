'use strict';
'require view';

return view.extend({
	render: function() {
		window.setTimeout(function() {
			window.location.replace('/wifi-manager/');
		}, 50);

		return E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, _('Wi-Fi Manager')),
			E('div', { 'class': 'cbi-map-descr' }, _('Opening the standalone Wi-Fi management interface…')),
			E('p', {}, [
				E('a', {
					'href': '/wifi-manager/',
					'class': 'btn cbi-button cbi-button-action'
				}, _('Open Wi-Fi Manager'))
			])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
