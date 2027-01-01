const action = new URLSearchParams(location.search).get('uuid') || 'com.klausbrazil.ulanzideck.power.sleep';
const hold = document.getElementById('hold');
const isLock = action.endsWith('.lock');

document.getElementById('hold-settings').hidden = isLock;
document.getElementById('lock-help').hidden = !isLock;

$UD.connect(action);
$UD.onConnected(() => $UD.sendToPlugin({ action: 'get' }));

$UD.onSendToPropertyInspector(({ payload } = {}) => {
  if (payload?.type === 'settings') hold.value = String(payload.holdMs);
});

hold.addEventListener('change', () => $UD.sendToPlugin({ action: 'setHold', value: hold.value }));
