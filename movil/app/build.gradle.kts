import java.util.Properties

plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.compose.compiler)
  alias(libs.plugins.kotlin.serialization)
  alias(libs.plugins.ksp)
}

// Dirección de la API (B.2), siempre terminada en /api/v1/.
// - debug: propiedad api.url de local.properties; si falta, la computadora vista desde el emulador.
// - release: propiedad api.url.release de gradle.properties (la completa Justin en TI-02.4).
//   Si falta o no usa HTTPS, assembleRelease falla; las compilaciones debug no se afectan.
val propiedadesLocales = Properties().apply {
  val archivo = rootProject.file("local.properties")
  if (archivo.exists()) archivo.inputStream().use { load(it) }
}
val urlApiDebug: String =
  propiedadesLocales.getProperty("api.url")?.trim()?.takeIf { it.isNotEmpty() }
    ?: "http://10.0.2.2:3000/api/v1/"
val urlApiRelease: String = providers.gradleProperty("api.url.release").orNull?.trim().orEmpty()

val archivoFirma = rootProject.file("keystore.properties")
val propiedadesFirma = Properties().apply {
  if (archivoFirma.exists()) archivoFirma.inputStream().use { load(it) }
}
val rutaKeystore = propiedadesFirma.getProperty("storeFile")?.trim().orEmpty()
val claveKeystore = propiedadesFirma.getProperty("storePassword")?.trim().orEmpty()
val aliasKeystore = propiedadesFirma.getProperty("keyAlias")?.trim().orEmpty()
val claveAlias = propiedadesFirma.getProperty("keyPassword")?.trim().orEmpty()
val tieneConfiguracionFirma =
  archivoFirma.exists() && rutaKeystore.isNotEmpty() && claveKeystore.isNotEmpty() &&
    aliasKeystore.isNotEmpty() && claveAlias.isNotEmpty()

android {
  namespace = "ec.edu.espoch.proyecsales"
  compileSdk = 36
  defaultConfig {
    applicationId = "ec.edu.espoch.proyecsales"
    minSdk = 26
    targetSdk = 36
    versionCode = 1
    versionName = "1.0.0"
  }

  signingConfigs {
    if (tieneConfiguracionFirma) {
      create("release") {
        storeFile = rootProject.file(rutaKeystore)
        storePassword = claveKeystore
        keyAlias = aliasKeystore
        keyPassword = claveAlias
      }
    }
  }

  buildTypes {
    debug {
      buildConfigField("String", "API_BASE_URL", "\"$urlApiDebug\"")
    }
    release {
      buildConfigField("String", "API_BASE_URL", "\"$urlApiRelease\"")
      isMinifyEnabled = false
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
      signingConfig = signingConfigs.findByName("release")
    }
  }
  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
  buildFeatures {
    compose = true
    aidl = false
    buildConfig = true
    shaders = false
  }

  packaging {
    resources {
      excludes += "/META-INF/{AL2.0,LGPL2.1}"
    }
  }
}

kotlin {
  jvmToolchain(17)
}

val verificarUrlApiRelease by tasks.registering {
  group = "verification"
  description = "Exige que api.url.release use HTTPS y termine en /api/v1/ antes de compilar release."
  val url = urlApiRelease
  doLast {
    if (!url.startsWith("https://") || !url.endsWith("/api/v1/")) {
      throw GradleException(
        "Falta la dirección pública de la API para release. En movil/gradle.properties escriba " +
          "api.url.release=https://<servidor>/api/v1/ (TI-02.4). Valor actual: \"$url\"",
      )
    }
  }
}
tasks.matching { it.name == "preReleaseBuild" }.configureEach { dependsOn(verificarUrlApiRelease) }

val verificarConfiguracionFirmaRelease by tasks.registering {
  group = "verification"
  description = "Exige la configuración de firma de release cuando existe la versión release."
  doLast {
    if (!tieneConfiguracionFirma) {
      throw GradleException(
        "Falta movil/keystore.properties. Cree la clave fuera del repositorio y configure " +
          "storeFile, storePassword, keyAlias y keyPassword.",
      )
    }
  }
}
tasks.matching { it.name == "preReleaseBuild" }.configureEach {
  dependsOn(verificarConfiguracionFirmaRelease)
}

dependencies {
  val composeBom = platform(libs.androidx.compose.bom)
  implementation(composeBom)
  androidTestImplementation(composeBom)

  // Core Android dependencies
  implementation(libs.androidx.core.ktx)
  implementation(libs.androidx.lifecycle.runtime.ktx)
  implementation(libs.androidx.activity.compose)

  // Arch Components
  implementation(libs.androidx.lifecycle.runtime.compose)
  implementation(libs.androidx.lifecycle.viewmodel.compose)

  // Compose
  implementation(libs.androidx.compose.ui)
  implementation(libs.androidx.compose.ui.tooling.preview)
  implementation(libs.androidx.compose.material3)
  // Tooling
  debugImplementation(libs.androidx.compose.ui.tooling)
  // Instrumented tests
  androidTestImplementation(libs.androidx.compose.ui.test.junit4)
  debugImplementation(libs.androidx.compose.ui.test.manifest)

  // Local tests: jUnit, coroutines, Android runner
  testImplementation(libs.junit)
  testImplementation(libs.kotlinx.coroutines.test)

  // Instrumented tests: jUnit rules and runners
  androidTestImplementation(libs.androidx.test.core)
  androidTestImplementation(libs.androidx.test.ext.junit)
  androidTestImplementation(libs.androidx.test.runner)
  androidTestImplementation(libs.androidx.test.espresso.core)

  // Navigation
  implementation(libs.androidx.navigation3.ui)
  implementation(libs.androidx.navigation3.runtime)
  implementation(libs.androidx.lifecycle.viewmodel.navigation3)

  // ProyecSales (B.2): API con Retrofit y kotlinx.serialization, caché con Room y sesión con DataStore
  implementation(libs.retrofit)
  implementation(libs.retrofit.converter.kotlinx.serialization)
  implementation(libs.okhttp)
  implementation(libs.kotlinx.serialization.json)
  implementation(libs.androidx.room.runtime)
  implementation(libs.androidx.room.ktx)
  ksp(libs.androidx.room.compiler)
  implementation(libs.androidx.datastore.preferences)
  testImplementation(libs.okhttp.mockwebserver3)
}
