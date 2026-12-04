# Energiefluss Template Card

![Vorschau der Energiefluss Template Card](images/screen.png)

Eine konfigurierbare Lovelace-Karte für Home Assistant zur Darstellung von **Photovoltaik, Batteriespeicher, Hausverbrauch und Stromnetz**. Mit Haus-, Solar-, Speicher- und Strommast-Illustrationen, animierten Energieflusslinien und einem grafischen Karteneditor mit Sensorsuche.

> **Entwicklungsstand:** Die Karte ist ein Prototyp. Bitte zuerst in einem **Test-Dashboard** ausprobieren. 

## Installation über den Marketplace (HACS)

1. Home Assistant öffnen und den **Marketplace (HACS)** aufrufen.
2. Im Marketplace oben rechts das Menü **⋮** öffnen und **Benutzerdefinierte Repositories** auswählen.
3. Die Repository-URL `https://github.com/mariohansl40-spec/energyfluss-template-card` einfügen und als Kategorie **Dashboard** auswählen.
4. Das Repository **Energiefluss Template Card** hinzufügen und **Herunterladen** wählen.
5. Nach der Installation die Dashboard-Seite neu laden. Die JavaScript-Ressource sollte automatisch eingetragen werden.
6. Ein **neues Test-Dashboard** öffnen, eine Karte hinzufügen und nach **Energiefluss Template** suchen. Alternativ eine manuelle Karte mit folgendem YAML anlegen:

```yaml
type: custom:energiefluss-template-card
title: Energie zuhause
```

7. Im Karteneditor die eigenen Sensoren auswählen und die Karte speichern. Das vorhandene Dashboard muss nicht verändert werden.

### Sensoren zuordnen

Die Sensoren sind von Anlage zu Anlage unterschiedlich. Der Editor bietet Suchfelder für:
- **PV-Leistung** (`pv_power`), **PV-Tagesertrag** (`pv_today`)
- **Batterie-Ladestand** (`battery_soc`), **Batterie-Leistung** (`battery_power`)
- **Hausverbrauch** (`home_power`)
- **Netzleistung** (`grid_power`): in der Anzeige ist ein negativer Wert Einspeisung, ein positiver Wert Netzbezug
- **Wechselrichter-Ausgang** (`inverter_power`)
- **Batterietemperatur** (`battery_temperature`) und **Batterie-Restlaufzeit** (`battery_runtime`)

Zusätzlich lassen sich Titel, Batterie-Marke und -Modell, Netzbezeichnung und Batteriereserve einstellen. Die Karte erwartet bei Leistungswerten **Watt (W)** und beim Ladestand **Prozent (%)**. Der PV-Tagesertrag wird aus Wh, kWh oder MWh in kWh umgerechnet. Andere Sensorwerte werden derzeit **nicht automatisch umgerechnet**. Prüfe insbesondere die Vorzeichen deiner Batterie- und Netzsensoren.

### Bilder

Bei der Installation über den Marketplace (HACS) werden die vier Standardillustrationen zusammen mit der Karte installiert: `haus.png`, `solar.png`, `speicher.png` und `strom.png`. Ein Test der Neuinstallation in Home Assistant hat bestätigt, dass die Dateien im Kartenordner unter `/config/www/community/energiefluss-template-card/` vorhanden sind und alle vier Illustrationen angezeigt werden.

Die Karte lädt die Standardbilder relativ zu ihrer JavaScript-Datei. **Bei der Marketplace-Installation müssen die Bilder nicht zusätzlich nach `/config/www/` kopiert werden.**

Im Karteneditor können unter **Bild Haus (URL)**, **Bild Solar (URL)**, **Bild Speicher (URL)** und **Bild Strom (URL)** alternativ eigene Bildadressen eingetragen werden. Leere Felder verwenden die mitgelieferten Standardbilder.

## Manuelle Installation

1. `dist/energiefluss-template-card.js` herunterladen und als `/config/www/energiefluss-template-card.js` ablegen.
2. In Home Assistant unter **Einstellungen → Dashboards → Ressourcen** eine JavaScript-Modul-Ressource mit der URL `/local/energiefluss-template-card.js` hinzufügen.
3. Die Dashboard-Seite neu laden und eine Karte vom Typ `custom:energiefluss-template-card` hinzufügen.
4. Für eine manuelle Installation zusätzlich die vier PNG-Dateien aus `dist/` in denselben Ordner wie `energiefluss-template-card.js` kopieren.

## Fehlerbehebung

- **Karte nicht gefunden:** Prüfen, ob die JavaScript-Ressource geladen wurde; anschließend Browserseite neu laden.
- **Alte Ansicht nach Update:** Browser-Cache umgehen bzw. Seite vollständig neu laden und die Marketplace-/HACS-Ressource kontrollieren.
- **Bilder fehlen:** Die Bild-URLs im Karteneditor prüfen und testen, ob z. B. `/local/haus.png` im Browser erreichbar ist.
- **Werte fehlen oder zeigen 0:** Die Sensor-IDs und deren Einheiten sowie Vorzeichen in Home Assistant prüfen.

## Entwicklung

Derzeit als Community-Prototyp bereitgestellt. Änderungen bitte zuerst in einem Test-Dashboard prüfen. Es gibt noch kein als stabil verifiziertes Release.
