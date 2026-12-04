# Sp32 Studio G.R.G

**Guía de laboratorio del ESP32-S3: 34 lecciones, simuladores en vivo, placa 3D, pinout, lector de firmware y datasheet.**

[![Abrir la PWA](https://img.shields.io/badge/abrir_la_app-gh--pages-1f7a55?style=for-the-badge)](https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/)
[![Descargar APK](https://img.shields.io/badge/descargar-APK-3ddc84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/gabrielrodriguezgonzalez/Sp32-Studio-G.R.G/releases/latest)
[![MIT License](https://img.shields.io/badge/licencia-MIT-1f7a55?style=for-the-badge)](LICENSE)

> **App web:** <https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/>
>
> **APK Android:** <https://github.com/gabrielrodriguezgonzalez/Sp32-Studio-G.R.G/releases/latest>

## Qué es

Sp32 Studio G.R.G es un proyecto independiente de Gabriel Rodríguez González, inspirado en [ESP32 Labs: the bench guide](https://github.com/agharsallah/esp-labs-web) (MIT). La idea y muchas de las prácticas provienen de ese proyecto original; este repositorio agrega su propia marca, empaquetado Android y despliegue. Incluye:

- **34 lecciones** de introducción, pantalla, Wi-Fi, RFID/NFC, Bluetooth LE y sonido.
- **Simuladores en vivo** de cada práctica: monitor serie, botones, pantalla, tarjetas y sensores simulados.
- **Placa ESP32-S3 DevKitC-1 en 3D** y pinout interactivo.
- **Lector de código**: muestra el firmware real de [esp-labs](https://github.com/agharsallah/esp-labs) y lo explica línea por línea.
- **Datasheet** del ESP32-S3 curado y con citas a la referencia de Espressif.
- **12 idiomas**, modo claro/oscuro y funcionamiento **offline** (PWA).

## Cómo funciona el simulador (importante)

No es un emulador del chip ni ejecuta el firmware compilado. Cada simulador es un componente de React que **reimplementa en TypeScript el comportamiento del firmware** de esa práctica: parsea los comandos del monitor serie, mantiene el estado (por ejemplo `off`, `on`, `blink`, `fade`, `sos`), calcula el PWM y dibuja el LED o la pantalla. El firmware C++ real solo se usa para el lector de código, que lo analiza en tiempo de compilación.

Por eso los laboratorios sirven para aprender y practicar sin placa, pero **no controlan hardware real**: para Wi-Fi, RFID, BLE o sonido reales hace falta el ESP32-S3 y los módulos.

## Desarrollo

Requisitos: Node 24.14+ y pnpm.

```sh
# El lector de código necesita el repo de firmware al lado
git clone https://github.com/agharsallah/esp-labs.git
git clone https://github.com/gabrielrodriguezgonzalez/Sp32-Studio-G.R.G.git
cd Sp32-Studio-G.R.G

pnpm install
pnpm dev        # http://localhost:5180
pnpm build      # PWA estática en dist/
pnpm preview    # sirve dist/
```

Para compilar con el lector de código, `FIRMWARE_DIR` debe apuntar al checkout de `esp-labs` (por defecto `../esp-labs`).

## App Android

El APK es un contenedor WebView que sirve la misma PWA desde los assets locales, sin depender de internet. Para reconstruirlo:

```sh
pnpm build

# Opción A: Gradle (necesita descargar los plugins de Android)
cd android
./gradlew assembleDebug

# Opción B: solo herramientas del SDK, sin Gradle (aapt2 + javac + d8 + apksigner)
bash android/build-apk.sh
```

En ambos casos el APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

El proyecto Android está en [`android/`](android/), con `applicationId` `com.gabrielrodriguezgonzalez.sp32studio`.

## Despliegue

- **GitHub Pages**: el workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) compila la PWA y la publica en cada push a `main`.
- **APK**: se adjunta a la release correspondiente.

## Atribución y licencia

Este es un proyecto independiente cuya **idea y base de prácticas** se tomaron de **ESP32 Labs**:

- Proyecto de referencia: <https://github.com/agharsallah/esp-labs-web> y <https://github.com/agharsallah/esp-labs>
- Licencia original: **MIT** (se conserva el aviso de copyright en `LICENSE`)

Se conserva el aviso de copyright y el texto de la [LICENSE](LICENSE). Los cambios propios de este repositorio (nombre, empaquetado Android, despliegue) también se publican bajo MIT.

El texto de la referencia del ESP32-S3 pertenece a Espressif. ESP32 y ESP32-S3 son marcas de Espressif Systems; este proyecto no está afiliado a Espressif.
