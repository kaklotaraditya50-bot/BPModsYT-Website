package com.ogbaazigar.store

import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.backdrops.layerBackdrop
import com.kyant.backdrop.backdrops.rememberLayerBackdrop
import com.ogbaazigar.store.data.AppRelease
import com.ogbaazigar.store.data.Category
import com.ogbaazigar.store.data.ChannelInfo
import com.ogbaazigar.store.data.Credit
import com.ogbaazigar.store.data.Game
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.data.StoreFeed
import com.ogbaazigar.store.data.StoreInfo
import com.ogbaazigar.store.data.StoreStats
import com.ogbaazigar.store.ui.components.AuroraBackground
import com.ogbaazigar.store.ui.components.DownloadGateSheet
import com.ogbaazigar.store.ui.components.GateRequest
import com.ogbaazigar.store.ui.components.StoreDock
import com.ogbaazigar.store.ui.components.StoreTab
import com.ogbaazigar.store.ui.screens.BrowseScreen
import com.ogbaazigar.store.ui.screens.CrewScreen
import com.ogbaazigar.store.ui.screens.HomeScreen
import com.ogbaazigar.store.ui.screens.ProjectDetailScreen
import com.ogbaazigar.store.ui.screens.SortMode
import com.ogbaazigar.store.ui.screens.UpdatesScreen
import com.ogbaazigar.store.ui.theme.Ink
import java.io.File
import java.io.FileOutputStream
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Renders the real screens on the JVM (Robolectric native graphics) and writes
 * PNGs to app/build/screenshots. This is the visual check used when no Android
 * device or emulator is attached. Artwork URLs are blank on purpose, so the
 * screenshots exercise the fallback art as well as the layout.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35], qualifiers = "w411dp-h891dp-xxhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class StoreScreenshotTest {

    @get:Rule
    val compose = createComposeRule()

    private fun capture(name: String, content: @Composable () -> Unit) {
        compose.mainClock.autoAdvance = false
        compose.setContent(content)
        compose.mainClock.advanceTimeBy(500L)
        val bitmap = compose.onRoot().captureToImage().asAndroidBitmap()
        val directory = File("build/screenshots").apply { mkdirs() }
        FileOutputStream(File(directory, "$name.png")).use { output ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)
        }
    }

    @Test
    fun home() = capture("01-home") {
        StoreFrame(StoreTab.Home) { feed ->
            HomeScreen(
                feed = feed,
                refreshNote = null,
                onRefresh = {},
                onOpenProject = {},
                onBrowse = {},
                onGame = {},
                onCategory = {},
                onCrew = {},
            )
        }
    }

    @Test
    fun browse() = capture("02-browse") {
        StoreFrame(StoreTab.Browse) { feed ->
            BrowseScreen(
                feed = feed,
                query = "",
                onQueryChange = {},
                category = null,
                onCategory = {},
                game = null,
                onGame = {},
                sort = SortMode.Popular,
                onSort = {},
                onOpenProject = {},
            )
        }
    }

    @Test
    fun updates() = capture("03-updates") {
        StoreFrame(StoreTab.Updates) { feed ->
            UpdatesScreen(
                feed = feed,
                installed = emptyMap(),
                checking = false,
                onCheck = {},
                onOpenProject = {},
                onInstallApp = {},
                onBrowse = {},
            )
        }
    }

    @Test
    fun crew() = capture("04-crew") {
        StoreFrame(StoreTab.Crew) { feed ->
            CrewScreen(feed = feed, onOpenUrl = {})
        }
    }

    @Test
    fun detail() = capture("05-detail") {
        Box(
            Modifier
                .fillMaxSize()
                .background(Ink.Base)
        ) {
            ProjectDetailScreen(
                project = demoFeed().projects.first() { it.featured },
                onBack = {},
                onDownload = {},
                onOpenUrl = {},
                onShare = {},
            )
        }
    }

    @Test
    fun downloadGate() = capture("06-gate") {
        Box(
            Modifier
                .fillMaxSize()
                .background(Ink.Base)
        ) {
            DownloadGateSheet(
                request = GateRequest(
                    title = "Sodium",
                    version = "0.6.13  ·  Performance",
                    fileName = "sodium-0.6.13.jar",
                    sizeBytes = 2_411_000,
                    url = "https://example.com/sodium.jar",
                ),
                initialDontAsk = false,
                onDismiss = {},
                onConfirm = {},
            )
        }
    }

    @Composable
    private fun StoreFrame(
        selected: StoreTab,
        content: @Composable (StoreFeed) -> Unit,
    ) {
        val feed = remember { demoFeed() }
        val backdrop = rememberLayerBackdrop {
            drawRect(Ink.Base)
            drawContent()
        }
        Box(
            Modifier
                .fillMaxSize()
                .background(Ink.Base)
        ) {
            Box(
                Modifier
                    .fillMaxSize()
                    .layerBackdrop(backdrop)
            ) {
                AuroraBackground(Modifier.fillMaxSize())
                content(feed)
            }
            StoreDock(
                modifier = Modifier.align(Alignment.BottomCenter),
                backdrop = backdrop,
                selected = selected,
                onSelect = {},
                updateBadge = 1,
            )
        }
    }
}

private fun demoFeed(): StoreFeed {
    val categories = listOf(
        Category("crossplay", "Crossplay", "#00e5ff", "Play together across editions."),
        Category("permissions", "Permissions", "#ffd166", "Roles and access."),
        Category("voice", "Voice Chat", "#ff2d95", "Talk while you play."),
        Category("management", "Management", "#7b5cff", "Server control."),
        Category("world", "World", "#39ff88", "New places to go."),
        Category("performance", "Performance", "#00ffc2", "More frames, less heat."),
        Category("shaders", "Shaders", "#b18cff", "Light that behaves."),
        Category("utility", "Utility", "#4dffa6", "Small tools that matter."),
    )
    val games = listOf(
        Game("minecraft", "Minecraft", "Minecraft"),
        Game("gta5", "Grand Theft Auto V", "GTA V"),
        Game("freefire", "Free Fire", "Free Fire"),
    )
    val projects = listOf(
        Project(
            slug = "geyser",
            name = "Geyser",
            summary = "A bridge/proxy allowing you to connect to Minecraft: Java Edition servers with Minecraft: Bedrock Edition.",
            description = "Geyser is a bridge between Minecraft: Bedrock Edition and Minecraft: Java Edition, allowing players on either edition to join the same server.\n\nIt is the quiet infrastructure piece behind half the crossplay servers you have played on, and it stays fast because it does very little more than translate packets.",
            version = "2.12.1-b1302",
            category = "crossplay",
            categoryName = "Crossplay",
            accent = "#00e5ff",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("crossplay", "bedrock", "proxy"),
            downloads = 1_534_415,
            rating = 4.5,
            ratingCount = 2401,
            author = "GeyserMC",
            authorName = "GeyserMC",
            publishedAt = "2026-12-04T18:20:00Z",
            featured = true,
            fileSize = 3_820_000,
            fileName = "Geyser-Spigot.jar",
            license = "MIT",
            sourceUrl = "https://github.com/GeyserMC/Geyser",
            installInstructions = "Drop the jar into your server's plugins folder and restart.",
        ),
        Project(
            slug = "simple-voice-chat",
            name = "Simple Voice Chat",
            summary = "A working voice chat in Minecraft. Proximity audio, groups and no external account.",
            description = "Voice chat that behaves like it belongs in the world: walk closer and hear people, walk away and they fade.",
            version = "bukkit-2.6.27",
            category = "voice",
            categoryName = "Voice Chat",
            accent = "#ff2d95",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("voice", "proximity"),
            downloads = 76_708_221,
            rating = 4.8,
            ratingCount = 8830,
            authorName = "henkelmax",
            author = "henkelmax",
            publishedAt = "2026-12-03T09:10:00Z",
            featured = true,
            fileSize = 1_240_000,
            fileName = "voicechat-bukkit-2.6.27.jar",
        ),
        Project(
            slug = "luckperms",
            name = "LuckPerms",
            summary = "A permissions plugin/mod for Minecraft servers, with a web editor and clean inheritance.",
            version = "5.5.71-bukkit",
            category = "permissions",
            categoryName = "Permissions",
            accent = "#ffd166",
            tags = listOf("permissions", "roles"),
            downloads = 3_066_839,
            rating = 4.4,
            ratingCount = 3800,
            author = "Luck",
            authorName = "Luck",
            publishedAt = "2026-12-02T14:45:00Z",
            fileSize = 2_180_000,
            fileName = "LuckPerms-Bukkit.jar",
        ),
        Project(
            slug = "tab",
            name = "TAB",
            summary = "An all-in-one solution for server tab lists, scoreboards and nametags.",
            version = "6.2.1",
            category = "management",
            categoryName = "Management",
            accent = "#7b5cff",
            tags = listOf("tablist", "scoreboard"),
            downloads = 1_357_610,
            rating = 4.5,
            ratingCount = 1600,
            authorName = "NEZNAMY",
            author = "NEZNAMY",
            publishedAt = "2026-12-01T11:00:00Z",
            fileSize = 1_910_000,
        ),
        Project(
            slug = "iris",
            name = "Iris Shaders",
            summary = "A modern shader loader that keeps the game smooth while making the light feel real.",
            description = "Iris runs the shader packs you already love, with better frame pacing and a cleaner settings surface than the old pipeline.",
            version = "1.9.2",
            category = "shaders",
            categoryName = "Shaders",
            accent = "#b18cff",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("shaders", "lighting", "fabric"),
            downloads = 8_902_334,
            rating = 4.7,
            ratingCount = 5120,
            authorName = "Iris Team",
            author = "IrisShaders",
            publishedAt = "2026-11-30T16:30:00Z",
            featured = true,
            fileSize = 6_120_000,
            fileName = "iris-1.9.2.jar",
        ),
        Project(
            slug = "sodium",
            name = "Sodium",
            summary = "The rendering overhaul that turns a struggling frame rate into an easy one.",
            version = "0.6.13",
            category = "performance",
            categoryName = "Performance",
            accent = "#00ffc2",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("fps", "rendering", "fabric"),
            downloads = 52_109_882,
            rating = 4.9,
            ratingCount = 21_400,
            authorName = "CaffeineMC",
            author = "jellysquid3",
            publishedAt = "2026-11-28T08:15:00Z",
            fileSize = 2_411_000,
            fileName = "sodium-0.6.13.jar",
        ),
        Project(
            slug = "distant-horizons",
            name = "Distant Horizons",
            summary = "See the world from much farther away without paying for it in frame rate.",
            version = "2.3.4",
            category = "world",
            categoryName = "World",
            accent = "#39ff88",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("lod", "render distance"),
            downloads = 4_721_003,
            rating = 4.6,
            ratingCount = 2900,
            authorName = "Distant Horizons Team",
            author = "DistantHorizons",
            publishedAt = "2026-11-26T19:00:00Z",
            fileSize = 18_300_000,
        ),
        Project(
            slug = "fabric-api",
            name = "Fabric API",
            summary = "The shared hooks nearly every Fabric mod quietly depends on.",
            version = "0.135.0+1.21.9",
            category = "utility",
            categoryName = "Utility",
            accent = "#4dffa6",
            gameName = "Minecraft",
            gameShort = "Minecraft",
            tags = listOf("library", "fabric"),
            downloads = 118_440_201,
            rating = 4.8,
            ratingCount = 31_000,
            authorName = "FabricMC",
            author = "modmuss50",
            publishedAt = "2026-11-24T10:40:00Z",
            fileSize = 2_020_000,
        ),
    )

    return StoreFeed(
        schema = 1,
        generatedAt = "2026-12-05T09:30:00Z",
        store = StoreInfo(
            name = "OG BAAZIGAR",
            tagline = "The shelf the crew actually uses.",
            announcement = "The December drop is live: new shader packs, a faster Sodium build and four server tools.",
            copyright = "© 2026 OG BAAZIGAR. Built for the crew.",
            credits = listOf(
                Credit("JatinGamerZ", "Founder & main developer", "https://youtube.com/@trg_megamii"),
                Credit("TRG Megamii", "Host & curator", "https://youtube.com/@trg_megamii"),
                Credit("The crew", "Testing & moderation", ""),
            ),
        ),
        channel = ChannelInfo(
            name = "TRG Megamii",
            handle = "@trg_megamii",
            url = "https://youtube.com/@trg_megamii",
            description = "Gameplay, server builds and the occasional mod that breaks everything.",
        ),
        stats = StoreStats(
            projects = projects.size,
            downloads = 1_376_979_930,
            authors = 12,
            reviews = 1152,
        ),
        categories = categories,
        games = games,
        projects = projects,
        apps = listOf(
            AppRelease(
                packageName = "com.ogbaazigar.store",
                name = "OG BAAZIGAR",
                summary = "The store, in your pocket.",
                versionName = "1.1.0",
                versionCode = 2,
                apkUrl = "https://example.com/og-baazigar-1.1.0.apk",
                sizeBytes = 11_700_000,
                changelog = "- Liquid glass dock\n- Public app updates",
                publishedAt = "2026-12-05T08:00:00Z",
            ),
            AppRelease(
                packageName = "com.ogbaazigar.tools",
                name = "Crew Tools",
                summary = "Server helpers for the crew.",
                versionName = "3.2.0",
                versionCode = 32,
                apkUrl = "https://example.com/crew-tools-3.2.0.apk",
                sizeBytes = 8_400_000,
                publishedAt = "2026-12-01T12:00:00Z",
            ),
        ),
    )
}
