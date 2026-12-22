# fit2027
Fitness, Nutrition &amp; Mobility Coach

## SMITY · Gewichtsprotokoll (Offline-Version 8)

Unter **Training** das Tagesgewicht in kg speichern. Für frühere Tage das Datum ändern. **Verlauf & Ziel** öffnet Start- und Zielgewicht, Zeiträume und Messliste. Einen Eintrag zum Bearbeiten antippen oder einzeln löschen. Auf dem Diagramm wischen oder den Regler verwenden. Fortschritt bezieht sich auf den letzten Messwert und ist auf 0 bis 100 % begrenzt. Bei identischem Start und Ziel erscheint die Abweichung.

Der 7-Tage-Schnitt verwendet ausschließlich Messungen im Kalenderfenster, auch vor der linken Diagrammgrenze. Keine Interpolation. Wochenvergleich und 28-Tage-Trend vergleichen jeweils die erste und letzte Woche mit mindestens drei Wiegetagen. **Monat** zeigt zusätzlich die tatsächliche erste und letzte Messung, Kraftvergleiche und die Ernährung im ausgewählten Monat. Der Ausblick verwendet die letzten 28 Tage bis zum angezeigten Stichtag und die heutigen Ziele.

Die Hinweise sind vorsichtige Faustregeln, keine medizinische Bewertung. Eine Anpassungsrichtung setzt mindestens drei Wiegetage pro Woche über vier Wochen sowie mindestens 20 Tage mit drei als gegessen markierten Mahlzeiten voraus. Auch diese Tage können unvollständig sein. Ein Bereich von 0,3 % dient als Toleranz. Bei überwiegend rückläufigen Vergleichslasten oder über 3 % Veränderung wird keine Kalorienanpassung vorgeschlagen. Das Kalorienziel bleibt unverändert. Andere Geräte, Technik oder Belastung können Kraftvergleiche verzerren.

Das Protokoll nutzt den vorhandenen lokalen Speicher und die vollständige JSON-Sicherung unter **Daten**. Auf dem iPhone die Datei manuell in iCloud Drive sichern. Sie enthält private Daten im Klartext. Der separate Trainingsmonats-Text enthält keine Körpergewichte. Import von Version 1 und 2 bleibt möglich. Vor dem Austausch neuer Sicherungen alle Geräte aktualisieren. Pro Datum gilt die neueste Änderung einschließlich Löschungen. Bei der ersten Online-Nutzung auf „Offline bereit“ warten und die App erneut öffnen.

Test mit synthetischen Daten im Projektordner über `node weight.test.cjs`. Der Test simuliert den Datenspeicher und die Dateiwiederherstellung. Ein echter iPhone- und iCloud-Test bleibt separat erforderlich.
