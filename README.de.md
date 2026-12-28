<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — Interaktionssprache" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4, beide Versionen">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="Version 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT-Lizenz">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH-Plugin">
</p>

# Interaktionssprache (dsh-interaction-language)

**Sorgen Sie dafür, dass der Tool-Ablauf und die Berichte des DSH-Agents in der von Ihnen gewählten Sprache laufen** — 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / dem Nutzer folgen (Standard: vereinfachtes Chinesisch). DSH-Nutzer gibt es auf der ganzen Welt, und die Interaktionssprache ist mehr als nur Chinesisch — zh ist der Ausgangspunkt, nicht die Obergrenze. Vorweg gesagt: Zwischenberichte und die abschließende Antwort folgen ohnehin der Sprache des Nutzers (wer auf Deutsch fragt, bekommt meist eine deutsche Antwort); das ist nicht das Verdienst des Plugins. Der Mehrwert des Plugins sind drei Dinge, die das Modell standardmäßig nicht zuverlässig hinbekommt: Beschreibungen von Tool-Aufrufen einheitlich in der gewählten Sprache, bei Fehlern eine deutsche Erläuterung (Ursache / Auswirkung / nächster Schritt) und bei mehrstufigen Aufgaben ein geregelter Abschlussbericht (Status / geänderte Dateien / Prüfergebnisse / offene Punkte). Befehle, Code und Ausgaben bleiben unverändert.

Das Plugin fügt dem Runtime-Context des Agents Anweisungen zur Interaktionssprache und zu den Berichtsregeln hinzu: Beschreibungen von Tool-Aufrufen (einschließlich `run_code.description` bei PTC), Fehlererläuterung und Abschlussbericht — und legt zugleich Sprache und Format der Zwischenberichte und der abschließenden Antwort fest (gegen Abdriften bei langen Aufgaben). Das Plugin liest keine Nutzerinhalte, geht nicht ins Netz, schreibt keine Dateien und ändert weder Presets noch Persona oder Tool-Schemas. Es löst keine zusätzlichen Modellanfragen aus.

## Wirkungsvergleich

| Szenario | Ohne Plugin (Modell-Standard) | Mit Plugin |
| --- | --- | --- |
| Beschreibung eines Tool-Aufrufs | `Run node --version to check the version` (oft auf Englisch) | `node --version ausführen, um die Node-Version zu prüfen` |
| Bei einem Fehler | Fügt möglicherweise nur die englische Original-Fehlermeldung ein | Behält die wichtigsten Originalstellen + deutsche Erläuterung: Ursache / Auswirkung / nächster Schritt |
| Mehrstufige Lieferung | Bericht nach Belieben, ob geprüft wurde, bleibt oft unklar | Zuerst der Status, dann bei Bedarf geänderte Dateien, Prüfergebnisse und offene Punkte |
| Zwischenbericht / abschließende Antwort | Folgt ohnehin der Sprache des Nutzers, meist Deutsch | Ebenfalls Deutsch, aber Sprache und Format sind festgelegt, sodass lange Aufgaben weniger leicht abdriften |

> Die obige Tabelle ist eine Veranschaulichung; es handelt sich um eine weiche Prompt-Vorgabe, und das tatsächliche Verhalten hängt vom Modell ab (siehe „Grenzen“). Die Screenshots unten zeigen einen echten Vorher-/Nachher-Vergleich derselben Aufgabe vor und nach der Installation des Plugins (mit Chinesisch als gewählter Sprache).

### Tool-Beschreibungen

| Vor der Plugin-Installation | Nach der Plugin-Installation |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="Vor der Plugin-Installation: Tool-Beschreibung auf Englisch"> | <img src="assets/after-1-tool.png" width="420" alt="Nach der Plugin-Installation: Tool-Beschreibung auf Chinesisch"> |

### Fehlererläuterung

| Vor der Plugin-Installation | Nach der Plugin-Installation |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="Vor der Plugin-Installation: Fehlererläuterung"> | <img src="assets/after-2-error.png" width="420" alt="Nach der Plugin-Installation: Fehlererläuterung auf Chinesisch"> |

### Abschlussbericht

| Vor der Plugin-Installation | Nach der Plugin-Installation |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="Vor der Plugin-Installation: Abschlussbericht"> | <img src="assets/after-3-report.png" width="420" alt="Nach der Plugin-Installation: Abschlussbericht"> |

## Kompatible Versionen

- **Deklarierte Kompatibilität**: DSH `>=0.3.0-rc.3 <0.5.0` (`engines.dsh` in `package.json`), umfasst 0.3.0-rc.3 und 0.4.0-rc.1.
- Die relevanten Änderungen in 0.4 (Cordis-Service-Schlüssel mit Doppelpunkt, strenge Schema-Validierung) sind defensiv angepasst; für die Desktop-Version 0.4 empfiehlt es sich weiterhin, die Konfigurationsseite und die `/language`-Karte zuerst in einem Testprofil zu prüfen.

## Installation und Deinstallation

Installation von GitHub (empfohlen):

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

Deinstallation:

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

Bei lokaler Entwicklung kann auch das lokale Quellverzeichnis verlinkt installiert werden (ersetzen Sie den Pfad durch den Ort Ihres eigenen Klons; behalten Sie nach einer Link-Installation das Quellverzeichnis — nach einem Verschieben ist eine Neuinstallation nötig):

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

Der Befehl lässt DSH die Plugin-Registrierung des `web`-Profils aktualisieren und nutzt das bereits vorhandene pnpm auf dem Rechner.

## Konfiguration

Standardmäßig aktiviert, vereinfachtes Chinesisch, Anti-Abdrift-Erinnerung alle 20 Schritte — ohne jede Konfigurationsänderung nutzbar. Es gibt nur drei Einstellungen: Hauptschalter, globale Sprache und Abstand der Anti-Abdrift-Erinnerungen. Tool-Beschreibungen, Zwischenberichte und abschließende Antwort folgen einheitlich der globalen Sprache; eine Einstellung pro Kanal gibt es nicht mehr (die alte `channels`-Konfiguration wird ignoriert).

Zum Ändern stehen vier Wege zur Auswahl:

- **`/language`-Menü**: Im Chat `/language` eingeben, das Menü öffnet sich und man klickt die Auswahl an (der aktuelle Wert ist mit ✓ (aktuell) markiert; globale Sprache, Interaktionssprache ein-/ausschalten, Anti-Abdrift 0/10/20/50 Schritte, Zurücksetzen auf Standard — Letzteres mit Rückfrage)
- **`/language`-Befehl**: `/language zh-TW` ändert die globale Sprache, `/language reminder=10` den Anti-Abdrift-Abstand, `/language on|off` schaltet ein oder aus, `/language reset` setzt auf Standard zurück (erneute Bestätigung nötig; der Befehlsname unterstützt nur englische Kleinschreibung). Der alte Name `/zh` bleibt als Kompatibilitäts-Alias erhalten und weist bei Verwendung darauf hin, dass er zu `/language` migriert ist
- **Plugin-Seite**: Die „Plugins“-Seite in DSH öffnen → die Zeile dieses Plugins → „Konfigurieren“; Änderungen wirken sofort
- **YAML-Konfiguration**: Das `config` dieser Zeile im Profil ändern (gleichwertige Schreibweise):

```yaml
config:
  enabled: true
  # Globale Sprache: zh-CN (简体中文, Standard) / zh-TW (繁體中文) / en (English)
  # / ja (日本語) / ko (한국어) / es (Español) / fr (Français) / de (Deutsch)
  # / pt (Português) / ru (Русский)
  # / auto (folgt der Hauptsprache der jüngsten Nachricht des Nutzers,
  #   vereinfachtes Chinesisch, wenn nicht bestimmbar).
  language: zh-CN
  # Abstand der Anti-Abdrift-Erinnerungen (Schritte): alle N Schritte wird
  # eine Spracherinnerung erneut gesendet, 0 schaltet sie ab.
  reminderEverySteps: 20
```

- Eine vom Nutzer in der laufenden Sitzung ausdrücklich angegebene Sprache hat Vorrang vor der Konfiguration; bei einer späteren Korrektur gilt die jüngste Angabe.
- Zwischenberichte haben ein festes Format: Bei mehrstufigen oder langen Aufgaben enthalten sie bei Bedarf die fünf Punkte „Phase / Erledigt / Aktuell / Nächster Schritt / Blocker“ („Erledigt“ enthält nur bestätigte Fakten, „Blocker“ wird weggelassen, wenn es keinen gibt); bei kurzen Aufgaben genügt ein Satz, ohne die Vorlage zu erzwingen. Die Feldnamen der Vorlage folgen der globalen Sprache und müssen nicht separat eingestellt werden.
- Eine fehlerhafte Konfiguration (unbekannte Option, Sprachwert außerhalb der Auswahl) führt direkt zu einem Fehler mit Angabe der möglichen Werte und scheitert nicht still; Ausnahme ist die alte `channels`-Konfiguration, die aus Kompatibilitätsgründen ignoriert wird.

## Injektion abschalten

Unter „Plugins“ → „Installierte Plugins“ die „Interaktionssprache“ finden und den Aktivierungsschalter ausschalten. Alternativ `config.enabled` in der eigenen `cordis.patch.yml` des Plugins auf `false` setzen und das Plugin neu laden oder den Web-Dienst neu starten; das Plugin wird dann weiterhin als aktiviert angezeigt, injiziert aber keine Anweisungen. Mit `true` lässt sich die Injektion wieder einschalten. Kein Preset muss geändert werden.

## Selbsttest

1. Nach der Installation unter „Plugins“ prüfen, ob das Plugin aktiviert ist. Wenn DSH einen Neustart verlangt oder die Installation per Kommandozeile nicht heiß geladen wurde, den vorhandenen Web-Dienst neu starten und die Seite aktualisieren. Beim Anlegen einer neuen Sitzung in den Agent-Presets den „Standardmodus“ wählen.
2. Die folgende Aufgabe senden, die keine Antwortsprache vorgibt:

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. Prüfen, ob der aus `description` stammende Text in den Tool-Karten, der Zwischenbericht und die abschließende Antwort auf vereinfachtem Chinesisch sind (der Standardsprache); Befehle und Ausgaben sollten unverändert bleiben. Danach eine weitere Sitzung im „PTC-Modus“ öffnen und den Test wiederholen, wobei jeder Befehl einen eigenen `run_code`-Aufruf bekommen soll; die Beschreibung in der äußeren Aufrufzeile prüfen. Wenn der „PTC-Modus“ nicht sichtbar ist, in den „Allgemeinen Einstellungen“ die Option „Code-Arbeitsansicht anzeigen“ einschalten.
4. Die Injektion abschalten und in einer neuen Sitzung erneut testen. Das Modell antwortet möglicherweise ohnehin von sich aus auf Chinesisch, sodass die Ausgabesprache allein nicht beweisen kann, ob der Schalter wirkt.

## Grenzen

Dies ist eine weiche Prompt-Vorgabe: Sie ändert keine Tools ohne `description`-Feld und übersetzt keine festen DSH-Titel. Bereiche, in denen der optionale Runtime-Context deaktiviert ist (zum Beispiel der eingebaute „Chat-Modus“), erhalten diese Anweisung nicht. Bei langen Aufgaben kann das Modell weiterhin abdriften; man kann die Anforderung in der laufenden Aufgabe erneut betonen oder später gesondert bewerten, stattdessen eine `agent/pre-step`-Erinnerung im ersten Schritt jeder Runde zu verwenden. Nach der Deinstallation wird nichts mehr injiziert, der Verlauf früherer Sitzungen wird jedoch nicht umgeschrieben.

## License

[MIT](LICENSE)
