package com.ogbaazigar.store.data

import android.content.Context
import com.google.gson.FieldNamingPolicy
import com.google.gson.Gson
import com.google.gson.GsonBuilder
import com.ogbaazigar.store.BuildConfig
import java.io.File
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Cache
import okhttp3.CacheControl
import okhttp3.OkHttpClient
import okhttp3.Request

/**
 * The whole catalogue is one public JSON document committed to the repo.
 * Raw GitHub is the source of truth (a commit is live in seconds); jsDelivr
 * is the CDN mirror. OkHttp keeps an HTTP cache, and the last good body is
 * also written to filesDir so a cold start with no network still opens the
 * store.
 */
class StoreRepository(context: Context) {

    private val appContext = context.applicationContext
    private val savedFile = File(appContext.filesDir, "store-feed.json")

    private val gson: Gson = GsonBuilder()
        .setFieldNamingPolicy(FieldNamingPolicy.LOWER_CASE_WITH_UNDERSCORES)
        .create()

    private val client: OkHttpClient = OkHttpClient.Builder()
        .cache(Cache(File(appContext.cacheDir, "feed-http"), 16L * 1024 * 1024))
        .connectTimeout(12, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .callTimeout(25, TimeUnit.SECONDS)
        .followRedirects(true)
        .build()

    fun readSaved(): StoreFeed? {
        return runCatching {
            if (!savedFile.exists()) return null
            gson.fromJson(savedFile.readText(), StoreFeed::class.java)?.takeIf {
                it.projects.isNotEmpty()
            }
        }.getOrNull()
    }

    suspend fun fetch(force: Boolean = false): Result<StoreFeed> = withContext(Dispatchers.IO) {
        val urls = listOf(BuildConfig.FEED_URL, BuildConfig.FEED_MIRROR)
        var lastError: Throwable? = null

        for (url in urls) {
            try {
                val request = Request.Builder()
                    .url(url)
                    .header("Accept", "application/json")
                    .apply {
                        if (force) cacheControl(CacheControl.Builder().noCache().build())
                    }
                    .build()

                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) {
                        throw IOException("Feed HTTP ${response.code}")
                    }
                    val body = response.body.string()
                    val feed = gson.fromJson(body, StoreFeed::class.java)
                    if (feed == null || feed.projects.isEmpty()) {
                        throw IOException("Feed has no projects")
                    }
                    savedFile.writeText(body)
                    return@withContext Result.success(feed)
                }
            } catch (t: Throwable) {
                lastError = t
            }
        }

        Result.failure(lastError ?: IOException("No feed available"))
    }
}
