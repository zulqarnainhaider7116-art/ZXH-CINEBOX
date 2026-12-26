# Preserve Android framework entry points and serialization metadata.
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.zxh.official.cinebox.MainActivity { *; }
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-keep class com.bumptech.glide.** { *; }
