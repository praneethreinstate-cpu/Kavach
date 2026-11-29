# Kavach Mobile starter

This is a scaffold, not the finished app or an exact reproduction of Kavach Web. No backend or authentication is implemented. Screen files are placeholders. To use it on Windows, extract this ZIP, open PowerShell in its folder, and run:

```
npx.cmd create-expo-app@latest kavach-mobile-runtime --template blank-typescript
cd kavach-mobile-runtime
npx.cmd expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar
```
Copy the scaffold's `src` directory into the generated runtime project. In the runtime package.json change `main` to `expo-router/entry`. In app.json add `"plugins": ["expo-router"]` inside the `expo` object. Run `npx.cmd expo start`. Scan with a compatible Expo Go version or use a development build.

The generated Expo project supplies SDK-compatible dependencies. Keep its package.json, app.json and tsconfig.json (with the changes above). Do not copy any secrets from the web project. Provide the web UI source and assets before implementing the matching mobile design.
