plugins {
    id("com.android.application")
}

android {
    namespace = "com.gabrielrodriguezgonzalez.sp32studio"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.gabrielrodriguezgonzalez.sp32studio"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        buildConfig = false
    }
}

// The PWA is built by pnpm into ../dist; copy it into the APK before every Android build.
val copyWebAssets by tasks.registering(Copy::class) {
    from(rootProject.file("../dist"))
    into(layout.projectDirectory.dir("src/main/assets/www"))
}

tasks.named("preBuild").configure { dependsOn(copyWebAssets) }
