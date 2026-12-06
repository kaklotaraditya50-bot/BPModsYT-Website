import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

// android/keystore.properties is local-only (gitignored). When it exists the
// release build is signed with the real store key, so a published APK can be
// updated in place. Back that file *and* android/keystore/ up: losing the key
// means every install has to uninstall before updating.
val keystoreProps = Properties().apply {
    val file = rootProject.file("keystore.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

android {
    namespace = "com.ogbaazigar.store"
    // Backdrop 2.0.2 and the Compose 1.13 line are compiled against 37.2.
    compileSdk {
        version = release(37) {
            minorApiLevel = 2
        }
    }
    buildToolsVersion = "37.0.0"

    defaultConfig {
        applicationId = "com.ogbaazigar.store"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"

        // The public, committed catalogue. GitHub raw is the source of truth;
        // jsDelivr is the CDN mirror if raw is unreachable.
        buildConfigField(
            "String",
            "FEED_URL",
            "\"https://raw.githubusercontent.com/kaklotaraditya50-bot/BPModsYT-Website/main/public/data/store.json\""
        )
        buildConfigField(
            "String",
            "FEED_MIRROR",
            "\"https://cdn.jsdelivr.net/gh/kaklotaraditya50-bot/BPModsYT-Website@main/public/data/store.json\""
        )
    }

    signingConfigs {
        if (keystoreProps.getProperty("storeFile") != null) {
            create("release") {
                storeFile = rootProject.file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            // Real key when available, debug key otherwise so a local release
            // build still installs. Never publish a debug-signed APK.
            signingConfig = signingConfigs.findByName("release")
                ?: signingConfigs.getByName("debug")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += setOf(
                "DebugProbesKt.bin",
                "kotlin-tooling-metadata.json",
                "kotlin/**",
                "META-INF/*.version",
                "META-INF/**/LICENSE.txt",
                "META-INF/AL2.0",
                "META-INF/LGPL2.1"
            )
        }
    }

    lint {
        checkReleaseBuilds = false
    }

    testOptions {
        unitTests {
            // Robolectric needs the merged resources for fonts and colours.
            isIncludeAndroidResources = true
            all {
                // Keep the screenshot JVM bounded; this machine runs close to
                // the memory ceiling with the Gradle and Kotlin daemons up.
                it.maxHeapSize = "1536m"
                // Robolectric's native Skia + Compose composition needs more
                // native stack than the 1 MB Windows default.
                it.jvmArgs("-Xss16m", "-XX:MaxMetaspaceSize=512m")
            }
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.19.1")
    implementation("androidx.activity:activity-compose:1.13.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.11.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.1")
    implementation("androidx.datastore:datastore-preferences:1.3.0")

    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.animation:animation")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-text")

    // Real liquid glass: backdrop sampling + lens refraction (API 33+).
    implementation("io.github.kyant0:backdrop:2.0.2")
    implementation("io.github.kyant0:shapes:1.2.1")

    // Artwork (the store thumbnails are SVG) + HTTP cache.
    implementation("io.coil-kt.coil3:coil-compose:3.6.3")
    implementation("io.coil-kt.coil3:coil-network-okhttp:3.6.3")
    implementation("io.coil-kt.coil3:coil-svg:3.6.3")
    implementation("com.squareup.okhttp3:okhttp:5.5.1")

    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.10.2")
    implementation("com.google.code.gson:gson:2.15.0")

    // Offline screenshot tests: render the real screens on the JVM so UI can
    // be checked without a device (see StoreScreenshotTest).
    testImplementation(platform("androidx.compose:compose-bom:2026.12.00"))
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
