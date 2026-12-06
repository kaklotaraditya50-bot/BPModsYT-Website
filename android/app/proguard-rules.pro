# Keep model field names for Gson (classes live in com.ogbaazigar.store.data).
-keep class com.ogbaazigar.store.data.** { *; }
-keepattributes Signature
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
