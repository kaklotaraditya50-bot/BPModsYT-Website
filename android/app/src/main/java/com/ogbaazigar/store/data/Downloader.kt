package com.ogbaazigar.store.data

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.webkit.MimeTypeMap

/**
 * Files go through the system DownloadManager, so the download survives the
 * app being killed and the user gets the normal notification. On API 29+
 * they land in Downloads/OG BAAZIGAR; older devices use the app's external
 * files dir to avoid a storage permission prompt.
 */
object Downloader {

    fun download(context: Context, project: Project): Result<Unit> = runCatching {
        val name = project.fileName.ifBlank {
            val ext = MimeTypeMap.getFileExtensionFromUrl(project.downloadUrl).ifBlank { "jar" }
            "${project.slug}.$ext"
        }
        downloadUrl(
            context = context,
            url = project.downloadUrl,
            fileName = name,
            title = name,
            description = "${project.name} · official build",
        ).getOrThrow()
    }

    fun downloadUrl(
        context: Context,
        url: String,
        fileName: String,
        title: String,
        description: String,
    ): Result<Unit> = runCatching {
        require(url.startsWith("http")) { "This release has no file yet" }
        val name = fileName.ifBlank { "download.bin" }

        val request = DownloadManager.Request(Uri.parse(url))
            .setTitle(title.ifBlank { name })
            .setDescription(description)
            .setMimeType(mimeOf(name))
            .setAllowedOverMetered(true)
            .setAllowedOverRoaming(true)
            .setNotificationVisibility(
                DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
            )
            .addRequestHeader(
                "User-Agent",
                "Mozilla/5.0 (Linux; Android ${Build.VERSION.RELEASE}) OG-BAAZIGAR/1.0"
            )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            request.setDestinationInExternalPublicDir(
                Environment.DIRECTORY_DOWNLOADS,
                "OG BAAZIGAR/$name"
            )
        } else {
            request.setDestinationInExternalFilesDir(
                context,
                Environment.DIRECTORY_DOWNLOADS,
                name
            )
        }

        val manager = context.getSystemService(DownloadManager::class.java)
            ?: error("Download manager unavailable")
        manager.enqueue(request)
    }

    fun open(context: Context, url: String): Result<Unit> = runCatching {
        require(url.startsWith("http")) { "No link" }
        val intent = android.content.Intent(
            android.content.Intent.ACTION_VIEW,
            Uri.parse(url)
        ).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }

    private fun mimeOf(name: String): String = when {
        name.endsWith(".jar", true) -> "application/java-archive"
        name.endsWith(".zip", true) -> "application/zip"
        name.endsWith(".apk", true) -> "application/vnd.android.package-archive"
        name.endsWith(".mcpack", true) -> "application/octet-stream"
        else -> "application/octet-stream"
    }
}
