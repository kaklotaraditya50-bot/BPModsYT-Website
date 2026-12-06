package com.ogbaazigar.store.data

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build

/**
 * Reads the installed version code for the packages named in the public feed.
 * That comparison is the whole update system: the feed says 140, the phone
 * says 137, the app offers 140.
 */
object InstalledApps {

    fun versions(context: Context, packages: Collection<String>): Map<String, Long> {
        val pm = context.packageManager
        return packages
            .filter { it.isNotBlank() }
            .distinct()
            .mapNotNull { pkg ->
                runCatching {
                    val info = if (Build.VERSION.SDK_INT >= 33) {
                        pm.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(0))
                    } else {
                        @Suppress("DEPRECATION")
                        pm.getPackageInfo(pkg, 0)
                    }
                    val code = if (Build.VERSION.SDK_INT >= 28) {
                        info.longVersionCode
                    } else {
                        @Suppress("DEPRECATION")
                        info.versionCode.toLong()
                    }
                    pkg to code
                }.getOrNull()
            }
            .toMap()
    }
}
