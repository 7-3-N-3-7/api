OVERLEAF-EKSPORT — HOVEDOPGAVE (VEKTOR-PDF + LATEX)
=====================================================

Indhold i denne mappe / dette arkiv (overleaf-export.zip):
<<<<<<< HEAD
- hovedopgave.tex         : Hovedrapporten (starter med forsiden, inkl. 15 indlejrede vektor-PDF'er samt 6 PNG-screenshots: 2 Kanban + 4 live UI)
- bilag-diagrammer.tex    : Modulært bilag med de øvrige 23 indlejrede vektor-PDF'er (samlet 38 vektor-PDF'er + 6 PNG'er i rapporten; 41 PDF'er + 6 PNG'er i diagrams/, mens det historiske `backend_class_diagram.puml` linkes interaktivt på https://7-3-n-3-7.github.io/api/#backend_class_diagram)
- diagrams/*.pdf          : 41 beskårne enkelt-sides vektor-PDF'er (Mermaid & 2 D2-diagrammer) eksporteret med Chrome Skia PDF uden rasterfiltre
- diagrams/*.png          : 2 Kanban-screenshots (`taiga-kanban.png`, `kanban-board-ghp.png`) og 4 live UI-screenshots (`ui-clinic-onboarding.png`, `ui-timefold-booking.png`, `ui-client-handshake-journal.png`, `ui-therapist-timeline-jgit.png`)
=======
- hovedopgave.tex         : Hovedrapporten (starter med forsiden, inkl. 13 indlejrede vektor-PDF'er samt 2 Kanban-screenshots)
- bilag-diagrammer.tex    : Modulært bilag med de øvrige 26 indlejrede vektor-PDF'er (samlet 39 vektor-PDF'er + 2 PNG'er i rapporten; alle 42 PDF'er i diagrams/ og 53 interaktive visninger på https://7-3-n-3-7.github.io/api/)
- diagrams/*.pdf          : 42 beskårne enkelt-sides vektor-PDF'er (Mermaid, PlantUML & 2 D2-diagrammer) eksporteret med Chrome Skia PDF uden rasterfiltre
- diagrams/*.png          : Kanban-screenshots (`taiga-kanban.png` og `kanban-board-ghp.png`)
>>>>>>> 173f6adb53640e7830f0d79410d37951c3c7cb6e
- diagrams-manifest.json  : Maskinlæsbar oversigt over kilder, orientering (portrait/landscape), dimensioner og filstørrelser

1. UPLOAD TIL OVERLEAF (ANBEFALET WORKFLOW)
-------------------------------------------
1) Gå til Overleaf -> "New Project" -> "Upload Project".
2) Vælg filen `overleaf-export.zip` (hovedopgave.tex ligger direkte i roden af arkivet).
3) Overleaf sætter automatisk kompilatoren til pdfLaTeX (ellers Menu -> Compiler -> pdfLaTeX).
4) Der kræves IKKE `--shell-escape`, Inkscape, Mermaid CLI i skyen eller eksterne billedværktøjer:
   alle diagrammer ligger allerede som rene vektor-PDF'er under `diagrams/` og indlæses via `\graphicspath`.

2. LOKAL GEN-GENERERING AF ALLE 42 VEKTOR-PDF'ER
------------------------------------------------
Fra projektets rodmappe (`z:\home\work\projects\api` / repo-roden) køres:

    npm run diagrams:pdf

Scriptet `scripts/render-diagrams-pdf.mjs` læser `.mmd`-, `.puml`- og `.d2`-filerne samt blokkene i
`HOVEDOPGAVE_DIAGRAMMER.md`, injicerer det ensartede blå/hvide tema i utematiserede diagrammer,
fjerner SVG-filtre/-masker der ellers ville tvinge rasterisering, rydder forældede PDF'er og skriver
alle 42 enkelt-sides vektor-PDF'er til `overleaf-export/diagrams/` samt opdaterer `diagrams-manifest.json`.

3. TIL-/FRAVALG AF BILAG OG ENKELTDIAGRAMMER
--------------------------------------------
- Alle 23 supplerende bilagsdiagrammer indlæses automatisk via linjen nederst i `hovedopgave.tex`:
      \IfFileExists{bilag-diagrammer.tex}{\input{bilag-diagrammer}}{}
  Vil du midlertidigt udelade diagram-bilagene, kan filen `bilag-diagrammer.tex` blot slettes
  eller udkommenteres i `hovedopgave.tex`.
- I `bilag-diagrammer.tex` er hvert diagram markeret med kommentaren:
      % --- <slug> ---
  Du kan frit udkommentere eller flytte individuelle figurer ud fra deres `<slug>`.
- Brede diagrammer (billedformat >= 1,35) roteres automatisk til tværformat via `\landscapefigure`
  (`pdflscape`-pakken), mens høje diagrammer vises stående via `\portraitfigure`.
