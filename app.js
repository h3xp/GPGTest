'use strict';

/*
 * GPG WebApp Test
 * Komplett lokal im Browser: OpenPGP.js (WebCrypto) wird genutzt,
 * keine Daten verlassen den Browser.
 *
 * Ablauf:
 *   1. Nutzer hinterlegt seinen öffentlichen GPG-Key.
 *   2. App erzeugt eine "Geheimbotschaft (Passwort)" und verschlüsselt sie
 *      mit dem Public Key des Nutzers -> Nutzer erhält verschlüsselte Nachricht.
 *   3. Nutzer entschlüsselt und sieht die Geheimbotschaft sowie den Public Key
 *      der WebApp. Er verschlüsselt die Geheimbotschaft dann mit dem Public Key
 *      der WebApp (mit seinem eigenen GPG-Tool) und gibt das Ergebnis hier ein.
 *   4. Die WebApp entschlüsselt mit ihrem eigenen Private Key und verifiziert,
 *      ob die Geheimbotschaft korrekt ist.
 */

// ---------------------------------------------------------------------------
// Key-Paar der WebApp (eingebettet, wird nie übertragen)
// ---------------------------------------------------------------------------
const WEBAPP_PUBLIC_KEY = `-----BEGIN PGP PUBLIC KEY BLOCK-----

xsBNBGsNtpMBCAChMVFsO401nz05lksuE7lKXfqlk/UcPe++8Xsxzdl99xQX
ltipMJVLqy21ID/y+xabH2Tk98RHEzRB4e0Oi+nnQFn7btWujEQ3eGbav+p5
2crly5+cuBEsyuzGIArse+VlFKYMcHbGc9rC6YLC4kkb3jkhDJOfj24m4lOM
kFnf2kyk1FnOUs0W5oC0RuinarPP29Rh69Z6zYORbklrkTjQJuJZQ8twNcyf
AmSjIW7RtaNFoSRVf1w0rrTdActVjn/5xlBighH7cVmnF3dv2QOBuARenqjD
+fzoMW7S8/FChXJj3so7gxNjdq/txQFaLvga4jONvkg4MEYEit7YPhMlABEB
AAHNJ0dQRyBXZWJBcHAgVGVzdCA8Z3BndGVzdGVyQGV4YW1wbGUuY29tPsLA
0QQTAQoAhQWCaw22kwMLCQcJEOfeuaOfobs/RRQAAAAAABwAIHNhbHRAbm90
YXRpb25zLm9wZW5wZ3Bqcy5vcmeaDGsdAvncfCT0h6pkBx4pA4HCewjLTboD
GwpDOgEykgUVCggODAQWAAIBAhkBApsDAh4BFiEEjwn5kasuGrSwjLXH5965
o5+huz8AAE6WB/9d9Wr+hzHgm/lsCzky+dXU0wdZrwfzZsPmPYj/8FDH4bv5
Wu5rpDh1RigHApZVkV+JOy+EG86izjifz8dINueVUBv4rpLRrBn6AuZ+Ioqe
HcG5WLESViChJL3kqPOCx/FL0JZfdpwFir8/vA9em47B7QMn4z5uTKffZbWJ
PB2XzhRFgf2RSZauephpfAn1I/WjjWHhp5ebBzbMNmm6mrQD/KIDaQAHZOP/
zRjin0Tu4E6CfIC8d0k19DVom5mn9IdKCaSreCwhcvXg1E3QYLuvpnRenbVk
rDUbZaKBWPBv2NQjLL3ZeimY/+BoDeLCJ3mQWJ1owVnRhtJyZT5ZdTF5zsBN
BGsNtpMBCACRNAXTZJ/IDAAwwiTMR1hd99Bj/uLssuWafPgSoRasWy7dvnuy
R6/jFvHs9M+f6L69+4uIh7KDw/SQ6oWSL4i7EherHEcmTqSzG7JN9G2YyCzy
18rTNB4onAO7jRND/c8ZuHUwf/Lfbn6mM5OhtPzK3IiyD/Rh+epCp7GaONPM
nVwV1ILWLlvQ6zSFTECMMl7SitpwGa5fO37VtnapA4UHoQ7Bym6A1PE9lCpT
yLwrRzYhzTaWO6uuTUNodPI1pQU/XqtR5pgaJe+VNDyE8RHbEpJ+36QyiYyy
wD9dh72tSrkFZxrFH30GRus8fyl7IR6iNod0mMFg7teLZwAL8zApABEBAAHC
wLwEGAEKAHAFgmsNtpMJEOfeuaOfobs/RRQAAAAAABwAIHNhbHRAbm90YXRp
b25zLm9wZW5wZ3Bqcy5vcmdqHk1DthMznMyE1i75/esgLJ3Jm58u8wPoSteP
stZOEwKbDBYhBI8J+ZGrLhq0sIy1x+feuaOfobs/AADAQwf+KL4ElYNFcCm+
HlA3BzJxAaLoaW7U09B30jw/pM0gVcvRYgJnvXFPHaquDeA6W7xEPWC9uu3N
V5wm7PV4iwGmYlkCsNwH5KWPWyQNOe1ZsnbiqPNXVWU1d1JQFPfYcXQ41Knt
Kqsffe79eh2vQ9zPUHYpnmFXc0uprtDRFz4U+LoM3Y85uVWEvFKG7ReB1bo0
NA9lcx46T6PGnEw8zrAFZ/wlENv8TZmtyvPwwqhh/0EtDaKfqriuWtF30Vns
kXpM5bPtMvKDkUTAQY5TnRmy4C1zCGSZ3Z66471JQMBPwrVkgCnoLfMxeM17
9ieTLICf7TmS8UfWfRFkjMP++VgLiA==
=ylpG
-----END PGP PUBLIC KEY BLOCK-----`;
const WEBAPP_PRIVATE_KEY = `-----BEGIN PGP PRIVATE KEY BLOCK-----

xcLYBGsNtpMBCAChMVFsO401nz05lksuE7lKXfqlk/UcPe++8Xsxzdl99xQX
ltipMJVLqy21ID/y+xabH2Tk98RHEzRB4e0Oi+nnQFn7btWujEQ3eGbav+p5
2crly5+cuBEsyuzGIArse+VlFKYMcHbGc9rC6YLC4kkb3jkhDJOfj24m4lOM
kFnf2kyk1FnOUs0W5oC0RuinarPP29Rh69Z6zYORbklrkTjQJuJZQ8twNcyf
AmSjIW7RtaNFoSRVf1w0rrTdActVjn/5xlBighH7cVmnF3dv2QOBuARenqjD
+fzoMW7S8/FChXJj3so7gxNjdq/txQFaLvga4jONvkg4MEYEit7YPhMlABEB
AAEAB/0XHrPHCmOepVBqyhvOaBXTjNc+mJI3ksqoYIqDAjuHzcCcAY7h9Y30
ZIER0aZae5kqdr5J+R+18hM0v+r4gyjxelFttt//QS8npaVbCtvezlZDz4j9
OYl9Gz4KzN3EPaERdny6nAbtQADIpCWVPk+uJ5maG+uwnyn1edDyAGJjsPmJ
XVbDuHhQ+hfbHcSZv6fgyRxV22yDdGXobtjg0NhmBjkfsMuA+N64IVj3RSl0
XRVu2LukYBemxGhn7u0Q5DuYNDnsBwOEZBSPG5TmBYTc8VZq/lwhtkfZsie0
u71AlD+otBGudSgLOZeDaVBxGw9mP4f6B94hNUoU6H1F3ymhBAC7z6TQfd0c
pFkKlcKNg0szum+sIjK5UxOll5ouOgYfy6xzeocvhLi8/UafCWu8ZHZgcIxV
jAG8bQjKQchIlB3oZctw0ZNsPf6Z2O9RDZBmQrlNggYYxeSziLnYR7YCzEqd
5CCmoRVeD8t51FtnSW8bCFSYOUGpofnwWJLhIypHIwQA27eV7tBfI3HVVisA
HX8T6KZ/oFMey7OTRD6L9Gvi3gE/abKsngzr92uzBvH/wPuOvExOsavCJO5R
n1J5NhHMoULvtDPgD/gRHdbeLp6Rhd3fd4+OkG0h4XLNnAVf3ZFsR9Yi8vLq
lwg9jAXIDbCSiEjVHgLJ9bTW0SVA6zuaBRcD/13zGHJiRYPlnDwVYjbwWLpW
GzFFQZUrRlL2zuQYxAQmL2fLSWf6xxptL25Qn9XeTPJgy7jeYYdKtNn7lJeX
+2JR3NqOXor/Ev5+fU+XyGZgxw5p0BIUAzJIUiTHEXhSzlm5qyKA0ezRZBqs
2IOVMp577Oqbm6vOL2YrFUowIiRXQOHNJ0dQRyBXZWJBcHAgVGVzdCA8Z3Bn
dGVzdGVyQGV4YW1wbGUuY29tPsLA0QQTAQoAhQWCaw22kwMLCQcJEOfeuaOf
obs/RRQAAAAAABwAIHNhbHRAbm90YXRpb25zLm9wZW5wZ3Bqcy5vcmeaDGsd
AvncfCT0h6pkBx4pA4HCewjLTboDGwpDOgEykgUVCggODAQWAAIBAhkBApsD
Ah4BFiEEjwn5kasuGrSwjLXH5965o5+huz8AAE6WB/9d9Wr+hzHgm/lsCzky
+dXU0wdZrwfzZsPmPYj/8FDH4bv5Wu5rpDh1RigHApZVkV+JOy+EG86izjif
z8dINueVUBv4rpLRrBn6AuZ+IoqeHcG5WLESViChJL3kqPOCx/FL0JZfdpwF
ir8/vA9em47B7QMn4z5uTKffZbWJPB2XzhRFgf2RSZauephpfAn1I/WjjWHh
p5ebBzbMNmm6mrQD/KIDaQAHZOP/zRjin0Tu4E6CfIC8d0k19DVom5mn9IdK
CaSreCwhcvXg1E3QYLuvpnRenbVkrDUbZaKBWPBv2NQjLL3ZeimY/+BoDeLC
J3mQWJ1owVnRhtJyZT5ZdTF5x8LYBGsNtpMBCACRNAXTZJ/IDAAwwiTMR1hd
99Bj/uLssuWafPgSoRasWy7dvnuyR6/jFvHs9M+f6L69+4uIh7KDw/SQ6oWS
L4i7EherHEcmTqSzG7JN9G2YyCzy18rTNB4onAO7jRND/c8ZuHUwf/Lfbn6m
M5OhtPzK3IiyD/Rh+epCp7GaONPMnVwV1ILWLlvQ6zSFTECMMl7SitpwGa5f
O37VtnapA4UHoQ7Bym6A1PE9lCpTyLwrRzYhzTaWO6uuTUNodPI1pQU/XqtR
5pgaJe+VNDyE8RHbEpJ+36QyiYyywD9dh72tSrkFZxrFH30GRus8fyl7IR6i
Nod0mMFg7teLZwAL8zApABEBAAEAB/4q52C7TBWsMeOShKMD2ybgqRshmMwr
XVbbdYaFVqTQ66Zm7eQ10tnFM1/rgJCiss49a4iYoGPebDWk5i7ueW4gvGFS
9WmOh5lBtPLT9t+1T5x8aseq7VDl9edicPZa1jFt66Nw37V/UHJKoJ3EH6q8
NDqNxooSsxoFdPBU3eqzH/AIQ/0zryLxsqS+/Ig8J0tGqdpAqszAP3YHSd6+
0gFAT559fg8/xL4BKME+L03QdcAwZFMbpqGMoNIYnTv/qyL3101XtatbQObX
sG6dW334d4c2YIxzk5+Pc4/kdtLp5zah6OsoZvJ2Ed6iGzXtubEXmHPDBvKK
BNcJU/B8B7h7BADAm79WsEDkBgrJIWEEZcSMr6PlsiLDpGNy1VP8RZMjnobL
IWbYYB59oe/CJhyf9H4oUVlK2Vrvl5iwvWRkty+ffscs+5VFo6Cfy5nyscrN
HX1LJWALcCbXS7n4bkTkpH8Hpyd2gmufLgOgPNIaGonhgyPUfw9LjBQELgIU
he8hnwQAwP4k8BSa10ALgSK2veOv5UrzXusz8RugEBb+CcVRKr99p79KTnUc
FylOFnqsBjgMCb9JUATZ8z75tE0KBvEAh799rcwMf2ERWb9kpoo4Nd5Xq7sX
lV+SOfByDJS1GOQRktrH7So8y5S+XMzEgWGj4tuJqWa7I/JiJvJMfDX/qTcD
/iuKQcQXmvtxMLkwLbX99XaHOluBJy29LWGPj0qW68KjhXlsyHky1y4Tmmhg
zzSCBb/FyedF1Agft8iJIaFYlffUUjRt2JzR9LdzI5R+7/UOpq7SdNzJpWNR
iDUzvU5+QE9tIUsO6A67CrlrkVmG8ET9ke8wUd4FNxDhKhDtOmHvRyvCwLwE
GAEKAHAFgmsNtpMJEOfeuaOfobs/RRQAAAAAABwAIHNhbHRAbm90YXRpb25z
Lm9wZW5wZ3Bqcy5vcmdqHk1DthMznMyE1i75/esgLJ3Jm58u8wPoStePstZO
EwKbDBYhBI8J+ZGrLhq0sIy1x+feuaOfobs/AADAQwf+KL4ElYNFcCm+HlA3
BzJxAaLoaW7U09B30jw/pM0gVcvRYgJnvXFPHaquDeA6W7xEPWC9uu3NV5wm
7PV4iwGmYlkCsNwH5KWPWyQNOe1ZsnbiqPNXVWU1d1JQFPfYcXQ41KntKqsf
fe79eh2vQ9zPUHYpnmFXc0uprtDRFz4U+LoM3Y85uVWEvFKG7ReB1bo0NA9l
cx46T6PGnEw8zrAFZ/wlENv8TZmtyvPwwqhh/0EtDaKfqriuWtF30VnskXpM
5bPtMvKDkUTAQY5TnRmy4C1zCGSZ3Z66471JQMBPwrVkgCnoLfMxeM179ieT
LICf7TmS8UfWfRFkjMP++VgLiA==
=LfUV
-----END PGP PRIVATE KEY BLOCK-----`;

const STORAGE_KEY = 'gpgtester-user-public-key';

// ---------------------------------------------------------------------------
// UI-Hilfsfunktionen
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);

function showStep(id) {
  document.querySelectorAll('.step').forEach((s) => (s.hidden = s.id !== id));
  document.querySelectorAll('.step-tab').forEach((t) => t.classList.toggle('active', t.dataset.step === id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setError(id, msg) {
  const el = $(id);
  if (!el) return;
  el.textContent = msg || '';
  el.classList.toggle('visible', !!msg);
}

function setStatus(id, msg, ok) {
  const el = $(id);
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'status' + (ok ? ' ok' : ' err');
}

async function copyText(id, btnId) {
  const text = $(id).value;
  const btn = $(btnId || id + '-copy');
  if (!btn) return;
  const old = btn.textContent;
  btn.disabled = true;
  const ok = !!(navigator.clipboard && navigator.clipboard.writeText)
    && (await navigator.clipboard.writeText(text).then(() => true, () => false));
  btn.disabled = false;
  btn.textContent = ok ? 'Kopiert ✓' : 'Kopieren fehlgeschlagen';
  setTimeout(() => { btn.textContent = old; }, 2000);
}

function validatePublicKey(armored) {
  const t = (armored || '').trim();
  if (!t) return null;
  if (t.startsWith('-----BEGIN PGP PUBLIC KEY BLOCK-----')) return t;
  try {
    const b64 = t.replace(/\s+/g, '');
    const buf = Uint8Array.from(atob(b64));
    if (buf[0] === 0x99) return t; // public key packet
  } catch (_) { /* ignore */ }
  return null;
}

// ---------------------------------------------------------------------------
// Test-Zustand
// ---------------------------------------------------------------------------
let currentSecret = null;
let currentCiphertext = null;

function generateSecret() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let s = '';
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return s;
}

function buildPlaintext() {
  return [
    'GPG WebApp Test',
    '=================',
    'Geheimbotschaft (Passwort): ' + currentSecret,
    '=================',
    '',
    'Public Key der WebApp:',
    WEBAPP_PUBLIC_KEY,
    ''
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Schritt 1: Key hinterlegen
// ---------------------------------------------------------------------------
async function saveKey() {
  const armored = validatePublicKey($('user-public-key').value);
  if (!armored) {
    setError('err-key', 'Der eingegebene Text ist kein gültiger öffentlicher GPG-Key. Erwartet: ein „PGP PUBLIC KEY BLOCK“ (armored Format).');
    return;
  }
  try {
    const key = await openpgp.readKey({ armoredKey: armored });
    if (!key) {
      setError('err-key', 'Key konnte nicht gelesen werden.');
      return;
    }
    localStorage.setItem(STORAGE_KEY, armored);
    $('key-fingerprint').textContent = 'Fingerprint: ' + key.getFingerprint();
    setStatus('status-1', 'Dein öffentlicher Key ist hinterlegt. Drücke „Test starten“.', true);
    setError('err-key', '');
  } catch (e) {
    setError('err-key', 'Key konnte nicht gelesen werden: ' + e.message);
  }
}

// ---------------------------------------------------------------------------
// Schritt 2: Nachricht verschlüsseln
// ---------------------------------------------------------------------------
async function startTest() {
  const armoredKey = validatePublicKey($('user-public-key').value);
  if (!armoredKey) {
    showStep('step-1');
    setError('err-key', 'Bitte hinterlege zuerst deinen öffentlichen GPG-Key.');
    return;
  }
  try {
    const key = await openpgp.readKey({ armoredKey });
    if (!key) {
      setError('err-key', 'Der eingegebene Key ist kein gültiger öffentlicher GPG-Key.');
      return;
    }
    currentSecret = generateSecret();
    const message = await openpgp.createMessage({ text: buildPlaintext() });
    currentCiphertext = await openpgp.encrypt({ message, encryptionKeys: [key] });
    $('test-ciphertext').value = currentCiphertext;
    showStep('step-2');
    setStatus('status-2', 'Die Nachricht ist verschlüsselt und an dich adressiert. Kopiere sie und entschlüssle sie mit deinem eigenen GPG-Tool.', true);
  } catch (e) {
    setError('err-key', 'Fehler beim Verschlüsseln: ' + e.message);
  }
}

// ---------------------------------------------------------------------------
// Schritt 3: Geheimbotschaft mit dem Public Key der WebApp verschlüsseln
// (Die App zeigt nur die Geheimbotschaft und das Kommando. Der Nutzer
//  entschlüsselt die Nachricht extern und verschlüsselt die Geheimbotschaft
//  mit seinem eigenen GPG-Tool – kein Private-Key, keine Klartext-Eingabe.)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Schritt 4: Ergebnis einreichen
// ---------------------------------------------------------------------------
async function submitResult() {
  const cipher = $('submitted-ciphertext').value.trim();
  if (!cipher) {
    setStatus('status-3', 'Bitte trage das Ergebnis deiner Verschlüsselung ein (verschlüsselte Nachricht).', false);
    return;
  }
  try {
    const priv = await openpgp.readPrivateKey({ armoredKey: WEBAPP_PRIVATE_KEY });
    const message = await openpgp.readMessage({ armoredMessage: cipher });
    const dec = await openpgp.decrypt({ message, decryptionKeys: [priv] });
    const plain = dec.data.trim();
    if (currentSecret && plain === currentSecret) {
      showStep('step-4');
      setStatus('status-4', 'Erfolg! Wir konnten deine Nachricht entschlüsseln und die Geheimbotschaft ist korrekt. Du kannst GPG-verschlüsselt kommunizieren – dein öffentlicher Key funktioniert und deine Verschlüsselung ist gültig. ✔', true);
    } else {
      setStatus('status-3', 'Entschlüsselung erfolgreich, aber die Geheimbotschaft stimmt nicht mit der erwarteten übereinstimmen. Prüfe, ob du exakt die Geheimbotschaft aus Schritt 3 verschlüsselt hast (ohne zusätzliche Zeichen).', false);
    }
  } catch (e) {
    setStatus('status-3', 'Deine Nachricht konnte nicht entschlüsselt werden: ' + e.message + ' (Hast du den Public Key der WebApp verwendet und ein armored „PGP MESSAGE“ – also mit --armor verschlüsselt – eingetragen?)', false);
  }
}

function newTest() {
  currentSecret = null;
  currentCiphertext = null;
  $('submitted-ciphertext').value = '';
  showStep('step-1');
}

// ---------------------------------------------------------------------------
// Initialisierung
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    $('user-public-key').value = stored;
  }

  $('btn-save-key').addEventListener('click', saveKey);
  $('btn-start-test').addEventListener('click', startTest);
  $('btn-next').addEventListener('click', () => showStep('step-3'));
  $('btn-submit-result').addEventListener('click', submitResult);
  $('btn-new-test').addEventListener('click', newTest);
  $('test-ciphertext-copy').addEventListener('click', () => copyText('test-ciphertext', 'test-ciphertext-copy'));
  $('user-public-key-copy').addEventListener('click', () => copyText('user-public-key', 'user-public-key-copy'));
  $('submitted-ciphertext-copy').addEventListener('click', () => copyText('submitted-ciphertext', 'submitted-ciphertext-copy'));
  document.querySelectorAll('.step-tab').forEach((tab) => {
    tab.addEventListener('click', () => showStep(tab.dataset.step));
  });
  showStep('step-1');

  // Hilfe-Texte ausfüllen
  $('gpg-command').textContent =
    'gpg --import webapp_key.txt\n' +
    'echo -n "GEHEIMBOTSCHAFT" > geheim.txt\n' +
    'gpg --encrypt --armor --trust-model always --recipient "gpgtester@example.com" --output geheim.gpg geheim.txt\n' +
    'cat geheim.gpg';
});
