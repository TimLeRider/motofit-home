# MotoFit Home
Préparation physique piste moto à la maison, sans matériel, hors ligne.

## Publier un APK
    git init -b main && git add . && git commit -m "v1"
    git remote add origin https://github.com/TimLeRider/motofit-home.git
    git push -u origin main
    git tag v1.0.0 && git push origin v1.0.0
Le tag crée la Release avec `MotoFit-Home.apk`. Un push sur `main` produit seulement un artefact dans l'onglet Actions.

## Clé de signature (à faire avant la première installation, PowerShell)
    keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname "CN=MotoFit"
    [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\debug.keystore")) | Set-Clipboard
GitHub > Settings > Secrets and variables > Actions : créer `DEBUG_KEYSTORE_BASE64`. `keytool` est fourni avec le JDK.
Il s'agit d'un APK debug, pour un usage personnel.

## Installer sur Android
Télécharger l'APK depuis la Release sur le téléphone, l'ouvrir, autoriser « Installer des applis inconnues », puis accepter les notifications.

## Changer l'icône
Remplacer les PNG de `assets/` (icône 1024×1024, splash 2732×2732), ou modifier `tools/icons.py` puis `python tools/icons.py`.
La CI génère les `mipmap-*` et l'icône adaptive. Garder le motif dans les 60 % centraux.

## Checklist de test
- [ ] APK installé, icône et splash corrects
- [ ] Onboarding : jours, durée, niveau, heure conservés après redémarrage
- [ ] Timer : pause, reprise, passer, son et vibration
- [ ] Repos affiché avec l'exercice suivant
- [ ] Rappel réglé à +2 min un jour sélectionné, app fermée
- [ ] Séance terminée : compteur de la semaine à jour
- [ ] Mode avion : tout fonctionne
