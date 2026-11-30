# GameCheats 1.1.0

Windows-Electron-Oberfläche mit lokaler Fabric-Mod-Verbindung. Der bisherige Mod-Code ist ein **ungetesteter Prototyp** und muss vor einer Veröffentlichung gegen die konkrete Minecraft-/Fabric-Version kompiliert und in einer Einzelspielerwelt geprüft werden.

## Update-System
Die App verwendet `electron-updater`. Automatische Updates funktionieren erst, wenn das Projekt in ein öffentliches oder passend authentifiziertes GitHub-Repository hochgeladen und `build.publish` in `package.json` mit dem eigenen GitHub-Benutzernamen/Repository angepasst wurde. Danach wird bei einem Release-Tag wie `v1.1.0` der Windows-Installer per GitHub Actions gebaut und veröffentlicht.

## Windows-Build
Auf Windows mit Node.js 22:
1. `npm install`
2. `npm run dist`

Das Ergebnis liegt in `dist/`. Die GitHub-Actions-Datei `.github/workflows/release-windows.yml` kann den Installer beim Push eines `v*`-Tags bauen und als GitHub Release veröffentlichen.

## Minecraft-Mod
`minecraft-mod/` enthält das Fabric-Mod-Projekt. Die in `gradle.properties` eingetragenen Versionen sind noch nicht verifiziert. Der Mod muss separat erfolgreich gebaut und in den `mods`-Ordner der passenden Fabric-Installation gelegt werden.

## Hinweis
Die Anwendung ist derzeit nicht als fertige, getestete EXE freigegeben. Keine Verwendung auf Multiplayer-Servern: Der Mod ist für lokale Einzelspielerwelten gedacht.
