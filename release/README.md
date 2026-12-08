# Release APK

This folder follows the common open-source pattern of keeping release/install artifacts easy to find.

## Current state
- **APK built locally and stored here**: `release/CoopKitchen-debug.apk`
- Size: 143,327,357 bytes (~143 MB)
- SHA256: `5DA344E23355CA0FFD77A2217F9933EC142830757B38B80DE7542E7BE7625B73`
- Built with: Expo prebuild + Gradle `assembleDebug`, Android SDK 36/37, JDK 17
- ABI: `arm64-v8a` only
- The GitHub Actions workflow at `.github/workflows/android-release.yml` builds the same debug APK and can attach it to GitHub Releases when a tag like `v0.1.0` is pushed.

## Build locally (when Android SDK is installed)
```bash
npm install
cd apps/mobile
npx expo prebuild --platform android
cd android
./gradlew assembleDebug --no-daemon
```

Copy output:
```powershell
Copy-Item apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk release/CoopKitchen-debug.apk -Force
```

## Notes
- For open-source/public repos, prefer attaching APKs to **GitHub Releases** and optionally committing only stable release APKs if desired. Debug APKs are usually release artifacts, not source.
- Before distributing, configure real Supabase/Colyseus env vars and signing/release build (`assembleRelease`) for production.
