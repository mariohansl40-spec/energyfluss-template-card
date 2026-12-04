# Energiefluss Template Card

Ein früher Prototyp einer Home-Assistant-Lovelace-Karte zur Darstellung von Energie- und Sensordaten. **Noch nicht produktionsreif und nicht als HACS-Release getestet.**

## Installation (manuell zum Testen)

1. Lade `dist/energiefluss-template-card.js` herunter und lege die Datei unter `/config/www/energiefluss-template-card.js` ab.
2. Füge in Home Assistant unter Dashboard-Ressourcen eine JavaScript-Modul-Ressource mit der URL `/local/energiefluss-template-card.js` hinzu.
3. Füge eine Karte vom Typ `custom:energiefluss-template-card` hinzu und wähle im Karteneditor die Sensoren aus.

Die Karte zeigt für nicht konfigurierte oder nicht verfügbare Sensoren einen Gedankenstrich. Die Sensoren werden nicht automatisch erkannt oder umgerechnet.

## Status

Dieses Repository enthält den ersten Quellstand. HACS-Kompatibilität, Darstellung und Editor müssen noch getestet werden, bevor ein Release empfohlen wird.
