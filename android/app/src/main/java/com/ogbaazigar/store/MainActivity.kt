package com.ogbaazigar.store

import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.kyant.backdrop.backdrops.layerBackdrop
import com.kyant.backdrop.backdrops.rememberLayerBackdrop
import com.ogbaazigar.store.data.AppRelease
import com.ogbaazigar.store.data.Downloader
import com.ogbaazigar.store.data.GateStore
import com.ogbaazigar.store.data.InstalledApps
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.data.StoreViewModel
import com.ogbaazigar.store.ui.accentOf
import com.ogbaazigar.store.ui.components.AuroraBackground
import com.ogbaazigar.store.ui.components.BootScreen
import com.ogbaazigar.store.ui.components.DownloadGateSheet
import com.ogbaazigar.store.ui.components.ErrorScreen
import com.ogbaazigar.store.ui.components.GateRequest
import com.ogbaazigar.store.ui.components.StoreDock
import com.ogbaazigar.store.ui.components.StoreTab
import com.ogbaazigar.store.ui.components.StoreToast
import com.ogbaazigar.store.ui.screens.BrowseScreen
import com.ogbaazigar.store.ui.screens.CrewScreen
import com.ogbaazigar.store.ui.screens.HomeScreen
import com.ogbaazigar.store.ui.screens.ProjectDetailScreen
import com.ogbaazigar.store.ui.screens.SortMode
import com.ogbaazigar.store.ui.screens.UpdatesScreen
import com.ogbaazigar.store.ui.theme.Ink
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
        )
        setContent { OgStore() }
    }
}

@Composable
private fun OgStore(viewModel: StoreViewModel = viewModel()) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val state by viewModel.state.collectAsStateWithLifecycle()
    val feed = state.feed

    val gateStore = remember { GateStore(context) }
    val skipGate by gateStore.skipGate.collectAsStateWithLifecycle(initialValue = false)

    var tab by rememberSaveable { mutableStateOf(StoreTab.Home) }
    var query by rememberSaveable { mutableStateOf("") }
    var category by rememberSaveable { mutableStateOf<String?>(null) }
    var game by rememberSaveable { mutableStateOf<String?>(null) }
    var sort by rememberSaveable { mutableStateOf(SortMode.Popular) }
    var detail by remember { mutableStateOf<Project?>(null) }
    var lastDetail by remember { mutableStateOf<Project?>(null) }
    var gateRequest by remember { mutableStateOf<GateRequest?>(null) }
    var toast by remember { mutableStateOf<String?>(null) }
    var installed by remember { mutableStateOf<Map<String, Long>>(emptyMap()) }

    LaunchedEffect(detail) {
        if (detail != null) lastDetail = detail
    }

    LaunchedEffect(toast) {
        if (toast != null) {
            delay(2800)
            toast = null
        }
    }

    fun installedPackages(): List<String> =
        feed?.apps?.map { it.packageName }.orEmpty()

    LaunchedEffect(feed?.apps) {
        installed = InstalledApps.versions(context, installedPackages())
    }

    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) {
        installed = InstalledApps.versions(context, installedPackages())
    }

    fun toastFor(message: String) {
        toast = message
    }

    fun startDownload(request: GateRequest) {
        Downloader.downloadUrl(
            context = context,
            url = request.url,
            fileName = request.fileName,
            title = request.title,
            description = if (request.isApk) {
                "App update · ${request.title}"
            } else {
                "${request.title} · official build"
            },
        ).fold(
            onSuccess = {
                toastFor(
                    "Download started · " +
                        request.fileName.ifBlank { request.title }
                )
            },
            onFailure = { failure ->
                toastFor(failure.message ?: "Couldn't start the download")
            },
        )
    }

    fun askDownload(request: GateRequest) {
        if (request.url.isBlank()) {
            toastFor("This release has no file yet")
            return
        }
        if (skipGate) startDownload(request) else gateRequest = request
    }

    fun askProject(project: Project) {
        val fileName = project.fileName.ifBlank {
            val extension = project.downloadUrl
                .substringBefore('?')
                .substringAfterLast('.', "jar")
                .lowercase()
            "${project.slug}.$extension"
        }
        askDownload(
            GateRequest(
                title = project.name,
                version = listOf(project.version, project.categoryName)
                    .filter { it.isNotBlank() }
                    .joinToString("  ·  "),
                fileName = fileName,
                sizeBytes = project.fileSize,
                url = project.downloadUrl,
                accent = accentOf(project.accent),
            )
        )
    }

    fun askApp(app: AppRelease) {
        askDownload(
            GateRequest(
                title = app.name.ifBlank { app.packageName },
                version = buildString {
                    append("v")
                    append(app.versionName.ifBlank { app.versionCode.toString() })
                    append("  ·  build ")
                    append(app.versionCode)
                },
                fileName = fileNameOf(app.apkUrl, "${app.packageName}.apk"),
                sizeBytes = app.sizeBytes,
                url = app.apkUrl,
                accent = Ink.Cyan,
                isApk = true,
            )
        )
    }

    fun shareProject(project: Project) {
        val link = project.downloadUrl.ifBlank { project.sourceUrl }
        val text = buildString {
            append(project.name)
            if (project.version.isNotBlank()) {
                append(" ")
                append(project.version)
            }
            append(" on OG BAAZIGAR")
            if (link.isNotBlank()) {
                append("\n")
                append(link)
            }
        }
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
        }
        runCatching {
            context.startActivity(Intent.createChooser(send, "Share ${project.name}"))
        }.onFailure {
            toastFor("Nothing can open the share sheet")
        }
    }

    fun openUrl(url: String) {
        if (url.isBlank()) return
        Downloader.open(context, url).onFailure { failure ->
            toastFor(failure.message ?: "Couldn't open the link")
        }
    }

    fun browseGame(slug: String) {
        game = slug
        category = null
        tab = StoreTab.Browse
    }

    fun browseCategory(slug: String) {
        category = slug
        game = null
        tab = StoreTab.Browse
    }

    val selfCode = BuildConfig.VERSION_CODE.toLong()
    val updateCount = feed?.apps?.count { app ->
        val current = installed[app.packageName]
            ?: if (app.packageName == context.packageName) selfCode else null
        current != null && current < app.versionCode && app.apkUrl.isNotBlank()
    } ?: 0

    val backdrop = rememberLayerBackdrop {
        drawRect(Ink.Base)
        drawContent()
    }

    BackHandler(enabled = detail != null) { detail = null }
    BackHandler(enabled = gateRequest != null) { gateRequest = null }

    Box(
        Modifier
            .fillMaxSize()
            .background(Ink.Base)
    ) {
        // The wallpaper and the active screen share one backdrop layer. Only
        // chrome that sits OUTSIDE this layer may sample it (the dock, the
        // detail chrome, sheets): a drawBackdrop inside its own layer would
        // record itself and loop. In-screen bars use FrostSurface instead.
        Box(
            Modifier
                .fillMaxSize()
                .layerBackdrop(backdrop)
        ) {
            AuroraBackground(Modifier.fillMaxSize())
            when {
                state.booting && feed == null -> BootScreen()
                feed == null -> ErrorScreen(
                    message = state.error ?: "The public catalogue is unreachable.",
                    onRetry = viewModel::refresh,
                )
                else -> when (tab) {
                    StoreTab.Home -> HomeScreen(
                        feed = feed,
                        refreshNote = state.error.takeIf { state.isOffline },
                        onRefresh = viewModel::refresh,
                        onOpenProject = { detail = it },
                        onBrowse = { tab = StoreTab.Browse },
                        onGame = ::browseGame,
                        onCategory = ::browseCategory,
                        onCrew = { tab = StoreTab.Crew },
                    )

                    StoreTab.Browse -> BrowseScreen(
                        feed = feed,
                        query = query,
                        onQueryChange = { query = it },
                        category = category,
                        onCategory = { category = it },
                        game = game,
                        onGame = { game = it },
                        sort = sort,
                        onSort = { sort = it },
                        onOpenProject = { detail = it },
                    )

                    StoreTab.Updates -> UpdatesScreen(
                        feed = feed,
                        installed = installed,
                        checking = state.refreshing,
                        onCheck = {
                            viewModel.refresh()
                            installed = InstalledApps.versions(context, installedPackages())
                        },
                        onOpenProject = { detail = it },
                        onInstallApp = ::askApp,
                        onBrowse = { tab = StoreTab.Browse },
                    )

                    StoreTab.Crew -> CrewScreen(
                        feed = feed,
                        onOpenUrl = ::openUrl,
                    )
                }
            }
        }

        if (feed != null) {
            StoreDock(
                modifier = Modifier.align(Alignment.BottomCenter),
                backdrop = backdrop,
                selected = tab,
                onSelect = { tab = it },
                updateBadge = updateCount,
            )
        }

        AnimatedVisibility(
            visible = detail != null,
            modifier = Modifier.fillMaxSize(),
            enter = slideInHorizontally(initialOffsetX = { it }) + fadeIn(),
            exit = slideOutHorizontally(targetOffsetX = { it }) + fadeOut(),
        ) {
            lastDetail?.let { project ->
                ProjectDetailScreen(
                    project = project,
                    onBack = { detail = null },
                    onDownload = ::askProject,
                    onOpenUrl = ::openUrl,
                    onShare = ::shareProject,
                )
            }
        }

        toast?.let { message ->
            Box(
                Modifier
                    .align(Alignment.BottomCenter)
                    .navigationBarsPadding()
                    .padding(start = 20.dp, end = 20.dp, bottom = 132.dp)
            ) {
                StoreToast(text = message)
            }
        }

        gateRequest?.let { request ->
            DownloadGateSheet(
                request = request,
                initialDontAsk = skipGate,
                onDismiss = { gateRequest = null },
                onConfirm = { dontAsk ->
                    gateRequest = null
                    scope.launch { gateStore.setSkip(dontAsk) }
                    startDownload(request)
                },
            )
        }
    }
}

private fun fileNameOf(url: String, fallback: String): String {
    val candidate = url.substringBefore('?').substringAfterLast('/')
    return candidate.takeIf { it.contains('.') && it.length < 120 } ?: fallback
}
