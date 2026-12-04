# Android

Wrapper WebView de la PWA de Sp32 Studio G.R.G. Sirve la build de `../dist` desde los assets del APK bajo `https://app.local`, así que las lecciones y simuladores funcionan sin conexión.

## Compilar

```sh
pnpm build                 # desde la raíz del repo: genera dist/
cd android
./gradlew assembleDebug    # APK en app/build/outputs/apk/debug/app-debug.apk
```

La tarea `copyWebAssets` copia `../dist` a `app/src/main/assets/www/` antes de compilar. No hace falta copiarlo a mano.

El APK de release se firma con la clave de debug para que se pueda instalar directamente. Para publicar en Google Play hay que generar una clave propia.

- `applicationId`: `com.gabrielrodriguezgonzalez.sp32studio`
- `minSdk`: 24
- `targetSdk`: 37
- Nombre visible: **Sp32 Studio G.R.G**

El contenido simula el ESP32-S3: no controla hardware real ni ejecuta firmware compilado.
