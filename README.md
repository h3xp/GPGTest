# GPG WebApp Test

Ein komplett im Browser laufendes Testtool, das belegt, dass du mit **GPG/OpenPGP**
sicher verschlüsselt kommunizieren kannst. Keine Daten verlassen dein Browser –
alle Berechnungen laufen lokal via **OpenPGP.js v6.3.3** (WebCrypto, ohne WASM).

## Wie es funktioniert

1. **Key hinterlegen** – Du trägst deinen öffentlichen GPG-Key ein (z. B. aus
   `gpg --armor --export deine_email`). Die App speichert ihn nur lokal
   (`localStorage`).
2. **Test starten** – Die App erzeugt eine zufällige „Geheimbotschaft (Passwort)",
   verschlüsselt sie mit deinem Public Key und liefert dir die verschlüsselte Nachricht.
3. **Entschlüsseln (extern)** – Du entschlüsselst die Nachricht mit deinem eigenen
   GPG-Tool und bekommst so die Geheimbotschaft **und** den Public Key der WebApp.
   Die WebApp zeigt weder die Geheimbotschaft noch den Public Key an – du bekommst
   beides ausschließlich durch das Entschlüsseln.
4. **Rückgabe** – Du verschlüsselt die Geheimbotschaft (die du gerade entschlüsselt hast)
   mit dem Public Key der WebApp (mit deinem eigenen GPG-Tool) und trägst das
   (verschlüsselte) Ergebnis ein.
5. **Ergebnis** – Die WebApp entschlüsselt es mit ihrem eigenen Private Key und prüft, ob
   die Geheimbotschaft korrekt ist. → Wenn ja, ist belegt, dass du GPG-verschlüsselt
   kommunizieren kannst.

> Der Prozess ist bewusst so aufgebaut, dass **nur dein öffentlicher Key** in die App
> geht und **nie Klartext eingegeben** werden muss. Du brauchst deinen privaten Key
> nur in deinem eigenen GPG-Tool (für das externe Entschlüsseln).

## Starten

Die App braucht keinen Server. Du kannst sie direkt öffnen:

```bash
# Option A: Datei direkt öffnen
xdg-open index.html        # Linux
open index.html            # macOS
```

…oder per lokalem HTTP-Server (empfohlen, damit WebCrypto sicher funktioniert):

```bash
python3 -m http.server 8000   # → http://localhost:8000
# oder
npx serve .
```

> Hinweis: WebCrypto läuft in „secure contexts" (https:// oder localhost). Unter
> `file://` funktioniert es in aktuellen Browsern (Chromium/Chrome/Firefox) ebenfalls.

## Veröffentlichen auf GitHub Pages

Die App ist komplett **statisch** (kein Server, kein Build) und nutzt **relative Pfade**
(`assets/openpgp.min.js`, `app.js`). Damit läuft sie sowohl unter einer User-Page
(`https://<name>.github.io`) als auch unter einer Project-Page
(`https://<name>.github.io/<repo>`).

### Methode 1: Deploy from a branch (am einfachsten)

1. Repository in GitHub öffnen → **Settings → Pages**
2. Unter *Build and deployment*: **Source: Deploy from a branch** wählen
3. Branch: `main`, Folder: `root`
4. Speichern – GitHub Pages deployt die Seite automatisch unter
   `https://<name>.github.io/<repo>/`.

### Methode 2: Deploy with GitHub Actions (CI)

Die Workflow-Datei `.github/workflows/deploy.yml` ist bereits vorhanden:

1. Repository in GitHub öffnen → **Settings → Pages**
2. Unter *Build and deployment*: **Source: Deploy with GitHub Actions** wählen
3. Danach genügt ein `push` auf `main` – der Workflow deployt die Seite automatisch.

> Falls dein Repo `master` statt `main` als Default-Branch nutzt, passe den Trigger in
> `.github/workflows/deploy.yml` an (`branches: [ master ]`).

## GPG CLI-Interop (Schritt 3)

Die WebApp zeigt dir die Befehle, die du mit deinem GPG-Tool ausführst:

```bash
gpg --import webapp_key.txt
echo -n "GEHEIMBOTSCHAFT" > geheim.txt
gpg --encrypt --armor --trust-model always --recipient "gpgtester@example.com" --output geheim.gpg geheim.txt
cat geheim.gpg
```

- **`GEHEIMBOTSCHAFT`**: Ersetze diesen Platzhalter durch die Geheimbotschaft, die du in
  Schritt 3 beim Entschlüsseln der Nachricht bekommen hast.
- **`webapp_key.txt`**: Speichere den Public Key der WebApp (den du beim Entschlüsseln
  der Nachricht in Schritt 3 erhalten hast) in diese Datei und importiere ihn.
- **`--armor`**: Wichtig – nur so wird die Nachricht als „PGP MESSAGE"-Block erzeugt,
  den du einfach kopieren kannst.
- **`--trust-model always`**: Der Public Key der WebApp ist in deinem Schlüsselbund noch
  nicht vertraut. Ohne diesen Flag bekommt gpg die Fehlermeldung *„Unusable public key"*.
  Der Flag überschreibt die Vertrauensprüfung und macht den Befehl zuverlässig.

## Sicherheit / Anmerkungen

- **Lokal**: Keine Daten werden übertragen. Der Private Key der WebApp ist im App-Code
  eingebettet und ausschließlich für diesen Test gedacht.
- **Dein privater Key** wird in die App niemals geladen – du entschlüsselst die
  Nachricht ausschließlich mit deinem eigenen GPG-Tool.
- In die App wird **kein Klartext** eingegeben, nur dein öffentlicher Key und das
  (verschüsselte) Ergebnis deiner Verschlüsselung.
- Die App ist ein Testtool, kein Produktiv-Tool.
- **Publishing**: Wenn die App auf GitHub Pages gehostet wird, ist der eingebettete
  Private Key der WebApp im App-Code sichtbar. Für diesen Test ist das unproblematisch –
  der eigentliche Beleg ist dein externer Entschlüsseln-Schritt mit deinem eigenen
  Schlüssel. Die App ist dennoch **kein** kryptografisch abgesichertes Produktiv-Tool.

## Technik

- **OpenPGP.js v6.3.3** (`assets/openpgp.min.js`) – asynchrone API, WebCrypto.
- WebApp-Key: RSA-2048, `GPG WebApp Test <gpgtester@example.com>`.
- E2E-Tests (puppeteer + Chromium): full openpgp.js-Flow, localStorage-Persistence,
  sowie ein „echtes" Interop-Test, in dem die externen Schritte (Entschlüsselung /
  Re-Verschlüsselung) über die **GPG-CLI** laufen.
