# AdMob uses WorkManager, whose Room database is created by reflection: R8 must not strip it.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.** { *; }
-keep class androidx.room.** { *; }
-keep class androidx.startup.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-dontwarn androidx.work.**
-dontwarn androidx.room.**
