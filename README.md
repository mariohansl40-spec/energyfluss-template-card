# Energiefluss Template Card

![Vorschau der Energiefluss Template Card](images/screen.png)

Eine konfigurierbare Lovelace-Karte für Home Assistant zur Darstellung von **Photovoltaik, Batteriespeicher, Hausverbrauch und Stromnetz**. Mit Haus-, Solar-, Speicher- und Strommast-Illustrationen, animierten Energieflusslinien und einem grafischen Karteneditor mit Sensorsuche.

> **Entwicklungsstand:** Die Karte ist ein Prototyp. Bitte zuerst in einem **Test-Dashboard** ausprobieren. Die vier Illustrationen sind derzeit noch **nicht im HACS-Download enthalten**; siehe Abschnitt „Bilder“.

## Installation über HACS

1. Home Assistant öffnen und **HACS** aufrufen.
2. In HACS oben rechts das Menü **⋮** öffnen und **Benutzerdefinierte Repositories** auswählen.
3. Die Repository-URL `https://github.com/mariohansl40-spec/energyfluss-template-card` einfügen und als Kategorie **Dashboard** auswählen.
4. Das Repository **Energiefluss Template Card** hinzufügen und **Herunterladen** wählen.
5. Falls Home Assistant dazu auffordert, die Dashboard-Seite neu laden. HACS sollte die JavaScript-Ressource automatisch eintragen.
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

### Bilder (wichtiger Hinweis)

Die Karte verwendet momentan standardmäßig folgende Pfade:
- `/local/haus.png`
- `/local/solar.png`
- `/local/speicher.png`
- `/local/strom.png`

Damit die Bilder **im derzeitigen Entwicklungsstand** erscheinen, müssen diese vier PNG-Dateien im jeweiligen Home Assistant unter `/config/www/` liegen. Alternativ können im Karteneditor die Felder **Bild Haus (URL)**, **Bild Solar (URL)**, **Bild Speicher (URL)** und **Bild Strom (URL)** auf eigene Bildadressen gesetzt werden.

**Wichtig:** Eine reine HACS-Installation lädt diese vier Bilddateien noch nicht mit herunter. Eine Version mit integrierten Bildern ist in Vorbereitung. Die Bilder sollten nicht als automatisch installiert beschrieben werden, bevor das Paket entsprechend aktualisiert und getestet ist.

## Manuelle Installation

1. `dist/energiefluss-template-card.js` herunterladen und als `/config/www/energiefluss-template-card.js` ablegen.
2. In Home Assistant unter **Einstellungen → Dashboards → Ressourcen** eine JavaScript-Modul-Ressource mit der URL `/local/energiefluss-template-card.js` hinzufügen.
3. Die Dashboard-Seite neu laden und eine Karte vom Typ `custom:energiefluss-template-card` hinzufügen.
4. Für die Illustrationen die oben beschriebenen PNG-Dateien bereitstellen.

## Fehlerbehebung

- **Karte nicht gefunden:** Prüfen, ob die JavaScript-Ressource geladen wurde; anschließend Browserseite neu laden.
- **Alte Ansicht nach Update:** Browser-Cache umgehen bzw. Seite vollständig neu laden und die HACS-Ressource kontrollieren.
- **Bilder fehlen:** Die Bild-URLs im Karteneditor prüfen und testen, ob z. B. `/local/haus.png` im Browser erreichbar ist.
- **Werte fehlen oder zeigen 0:** Die Sensor-IDs und deren Einheiten sowie Vorzeichen in Home Assistant prüfen.

## Entwicklung

Derzeit als Community-Prototyp bereitgestellt. Änderungen bitte zuerst in einem Test-Dashboard prüfen. Es gibt noch kein als stabil verifiziertes Release.
