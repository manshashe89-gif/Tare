# Keep Firebase
-keep class com.google.firebase.** { *; }

# Keep Kotlin Metadata
-keep class kotlin.Metadata { *; }

# Keep Hilt
-keep class dagger.hilt.** { *; }

# Keep Room
-keep class androidx.room.** { *; }

-dontwarn javax.annotation.**
