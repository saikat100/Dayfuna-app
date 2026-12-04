# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# React Native, Hermes and the New Architecture ship their own consumer rules.
# react-native-keychain / netinfo / webview / svg / screens / gesture-handler
# ship consumer rules in their AARs; add keeps here only if a release build
# shows a stripped class (check `adb logcat` after a minified release run).
-keep class com.dayfuna.app.** { *; }
