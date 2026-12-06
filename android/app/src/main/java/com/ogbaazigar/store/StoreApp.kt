package com.ogbaazigar.store

import android.app.Application
import coil3.ImageLoader
import coil3.SingletonImageLoader
import coil3.svg.SvgDecoder

class StoreApp : Application() {
    override fun onCreate() {
        super.onCreate()

        // The store art is SVG, so Coil needs the SVG decoder registered once.
        // Everything else (disk cache, OkHttp fetcher) is wired by the library.
        SingletonImageLoader.setSafe { context ->
            ImageLoader.Builder(context)
                .components { add(SvgDecoder.Factory()) }
                .build()
        }
    }
}
