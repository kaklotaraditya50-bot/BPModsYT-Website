package com.ogbaazigar.store.ui.screens

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.BuildConfig
import com.ogbaazigar.store.data.AppRelease
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.data.StoreFeed
import com.ogbaazigar.store.ui.components.ContentCard
import com.ogbaazigar.store.ui.components.DockSpace
import com.ogbaazigar.store.ui.components.FrostSurface
import com.ogbaazigar.store.ui.components.Hairline
import com.ogbaazigar.store.ui.components.ProjectRow
import com.ogbaazigar.store.ui.components.ScreenHeader
import com.ogbaazigar.store.ui.components.SectionHeader
import com.ogbaazigar.store.ui.components.StoreImage
import com.ogbaazigar.store.ui.components.T
import com.ogbaazigar.store.ui.components.pressable
import com.ogbaazigar.store.ui.formatBytes
import com.ogbaazigar.store.ui.formatCount
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.relativeDate
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

@Composable
fun UpdatesScreen(
    feed: StoreFeed,
    installed: Map<String, Long>,
    checking: Boolean,
    onCheck: () -> Unit,
    onOpenProject: (Project) -> Unit,
    onInstallApp: (AppRelease) -> Unit,
    onBrowse: () -> Unit,
) {
    val context = LocalContext.current
    val topInset = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val selfPackage = context.packageName
    val apps = feed.apps.filter { it.packageName.isNotBlank() }
    val updates = apps.count { app ->
        val current = installed[app.packageName] ?: if (app.packageName == selfPackage) {
            BuildConfig.VERSION_CODE.toLong()
        } else {
            null
        }
        current != null && current < app.versionCode && app.apkUrl.isNotBlank()
    }
    val fresh = feed.projects.sortedByDescending { it.publishedAt }.take(6)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            start = 20.dp,
            end = 20.dp,
            top = topInset + 8.dp,
            bottom = DockSpace + 14.dp,
        ),
    ) {
        item(key = "header") {
            ScreenHeader(
                kicker = "One catalogue for everyone",
                title = "Updates",
                modifier = Modifier.fillMaxWidth(),
                trailing = {
                    Box(
                        Modifier
                            .size(44.dp)
                            .pressable(scaleDown = 0.92f, onClick = onCheck),
                        contentAlignment = Alignment.Center,
                    ) {
                        FrostSurface(
                            modifier = Modifier.matchParentSize(),
                            shape = CircleShape,
                        )
                        SpinningGlyph(spinning = checking)
                    }
                },
            )
        }

        item(key = "summary") {
            UpdateSummary(
                updates = updates,
                checking = checking,
                lastChecked = relativeDate(feed.generatedAt),
                onCheck = onCheck,
                modifier = Modifier.padding(top = 18.dp),
            )
        }

        item(key = "appsHeader") {
            SectionHeader(
                title = if (apps.isEmpty()) "This app" else "Your apps",
                modifier = Modifier.padding(top = 30.dp),
            )
        }
        item(key = "appsIntro") {
            T(
                if (apps.isEmpty()) {
                    "Crew apps you install from the store will show their version here."
                } else {
                    "Apps published by the crew. Install once — every later release appears here for everyone."
                },
                Type.Caption,
                Ink.TextFaint,
                modifier = Modifier.padding(top = 5.dp),
            )
        }

        if (apps.isEmpty()) {
            item(key = "appsEmpty") {
                NoAppsCard(
                    selfVersion = BuildConfig.VERSION_NAME,
                    selfPackage = selfPackage,
                    modifier = Modifier.padding(top = 13.dp),
                )
            }
        } else {
            item(key = "appList") {
                ContentCard(modifier = Modifier.padding(top = 13.dp)) {
                    Column(Modifier.padding(horizontal = 10.dp, vertical = 4.dp)) {
                        apps.forEachIndexed { index, app ->
                            AppRow(
                                app = app,
                                installedCode = installed[app.packageName],
                                isSelf = app.packageName == selfPackage,
                                onAction = { onInstallApp(app) },
                            )
                            if (index != apps.lastIndex) {
                                Hairline(Modifier.padding(start = 65.dp))
                            }
                        }
                    }
                }
            }
            item(key = "selfNote") {
                if (apps.any { it.packageName == selfPackage }) {
                    Row(
                        Modifier
                            .padding(top = 10.dp)
                            .fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        GlyphIcon(Glyph.Info, Ink.TextFaint, size = 12.dp)
                        Spacer(Modifier.width(6.dp))
                        T(
                            "The store itself updates through the same public catalogue.",
                            Type.Caption.copy(fontSize = 11.5.sp),
                            Ink.TextFaint,
                        )
                    }
                }
            }
        }

        item(key = "freshHeader") {
            SectionHeader(
                title = "New shelf arrivals",
                modifier = Modifier.padding(top = 30.dp),
                action = "Browse all",
                onAction = onBrowse,
            )
        }

        item(key = "freshList") {
            ContentCard(modifier = Modifier.padding(top = 13.dp)) {
                Column(Modifier.padding(horizontal = 8.dp, vertical = 5.dp)) {
                    fresh.forEachIndexed { index, project ->
                        ProjectRow(
                            project = project,
                            onOpen = { onOpenProject(project) },
                            trailingVersion = relativeDate(project.publishedAt)
                                .ifBlank { project.version },
                        )
                        if (index != fresh.lastIndex) {
                            Hairline(Modifier.padding(start = 65.dp))
                        }
                    }
                }
            }
        }

        item(key = "catalogue") {
            CatalogueCard(
                feed = feed,
                checking = checking,
                onCheck = onCheck,
                modifier = Modifier.padding(top = 30.dp),
            )
        }

        item(key = "how") {
            HowItWorks(modifier = Modifier.padding(top = 14.dp))
        }

        item(key = "footer") {
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 32.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                T(
                    "CHECKS USE THE PUBLIC CATALOGUE",
                    Type.Micro.copy(letterSpacing = 1.6.sp),
                    Ink.TextFaint.copy(alpha = 0.75f),
                )
            }
        }
    }
}

/* -------------------------------------------------------------------------- */

@Composable
private fun UpdateSummary(
    updates: Int,
    lastChecked: String,
    checking: Boolean,
    onCheck: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(
                Brush.linearGradient(
                    if (updates > 0) {
                        listOf(Ink.Mint.copy(alpha = 0.13f), Ink.Surface.copy(alpha = 0.80f))
                    } else {
                        listOf(Ink.Mint.copy(alpha = 0.055f), Ink.Surface.copy(alpha = 0.74f))
                    }
                )
            )
            .border(
                0.8.dp,
                if (updates > 0) Ink.Mint.copy(alpha = 0.22f) else Color.White.copy(alpha = 0.075f),
                RoundedCornerShape(24.dp),
            )
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Ink.Mint.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(
                if (updates > 0) Glyph.Download else Glyph.Check,
                Ink.Mint,
                size = 22.dp,
                strokeWidth = 2f,
            )
        }
        Spacer(Modifier.width(13.dp))
        Column(Modifier.weight(1f)) {
            T(
                when {
                    checking -> "Checking the catalogue…"
                    updates > 0 -> "$updates ${if (updates == 1) "app" else "apps"} ready to update"
                    else -> "Everything is up to date"
                },
                Type.BodyStrong,
                Ink.Text,
            )
            Spacer(Modifier.height(2.dp))
            T(
                if (lastChecked.isBlank()) {
                    "Catalogue from the public repository"
                } else {
                    "Catalogue checked $lastChecked"
                },
                Type.Caption,
                Ink.TextFaint,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        Spacer(Modifier.width(10.dp))
        Box(
            Modifier
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.07f))
                .border(0.7.dp, Color.White.copy(alpha = 0.10f), CircleShape)
                .pressable(enabled = !checking, scaleDown = 0.94f, onClick = onCheck)
                .padding(horizontal = 13.dp, vertical = 8.dp)
        ) {
            T(
                if (checking) "Working" else "Check",
                Type.ButtonSmall.copy(fontSize = 11.sp),
                if (checking) Ink.TextFaint else Ink.Text,
                maxLines = 1,
            )
        }
    }
}

@Composable
private fun AppRow(
    app: AppRelease,
    installedCode: Long?,
    isSelf: Boolean,
    onAction: () -> Unit,
) {
    val current = installedCode ?: if (isSelf) BuildConfig.VERSION_CODE.toLong() else null
    val updateReady = current != null && current < app.versionCode && app.apkUrl.isNotBlank()
    val installed = current != null
    val canGet = !installed && app.apkUrl.isNotBlank()

    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 4.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(50.dp)
                .clip(RoundedCornerShape(15.dp))
                .background(Ink.Mint.copy(alpha = 0.10f))
                .border(0.7.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(15.dp))
        ) {
            StoreImage(
                url = app.iconUrl,
                modifier = Modifier
                    .matchParentSize()
                    .padding(3.dp)
                    .clip(RoundedCornerShape(12.dp)),
                contentScale = ContentScale.Crop,
                fallback = Ink.Mint.copy(alpha = 0.20f),
                fallbackLabel = app.name.ifBlank { "OG" },
            )
        }
        Spacer(Modifier.width(11.dp))
        Column(Modifier.weight(1f)) {
            T(
                app.name.ifBlank { app.packageName },
                Type.BodyStrong,
                Ink.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(2.dp))
            T(
                buildString {
                    append("v")
                    append(app.versionName.ifBlank { app.versionCode.toString() })
                    if (app.sizeBytes > 0) {
                        append("  ·  ")
                        append(formatBytes(app.sizeBytes))
                    }
                    if (updateReady && installedCode != null) {
                        append("  ·  installed $installedCode")
                    }
                },
                Type.Caption,
                Ink.TextFaint,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (updateReady && app.changelog.isNotBlank()) {
                Spacer(Modifier.height(3.dp))
                T(
                    app.changelog.lineSequence().firstOrNull().orEmpty().trimStart('-', ' '),
                    Type.Caption.copy(fontSize = 11.5.sp),
                    Ink.TextDim,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        Spacer(Modifier.width(9.dp))
        when {
            updateReady -> MiniAction("Update", primary = true, onClick = onAction)
            canGet -> MiniAction("Get", primary = false, onClick = onAction)
            installed -> Row(verticalAlignment = Alignment.CenterVertically) {
                GlyphIcon(Glyph.Check, Ink.Mint, size = 12.dp, strokeWidth = 2.2f)
                Spacer(Modifier.width(4.dp))
                T("Latest", Type.Caption.copy(fontSize = 11.sp), Ink.TextDim)
            }
            else -> T("Soon", Type.Caption, Ink.TextFaint)
        }
    }
}

@Composable
private fun MiniAction(
    label: String,
    primary: Boolean,
    onClick: () -> Unit,
) {
    Box(
        Modifier
            .clip(CircleShape)
            .background(if (primary) Ink.Mint else Color.White.copy(alpha = 0.075f))
            .then(
                if (primary) Modifier else {
                    Modifier.border(0.7.dp, Color.White.copy(alpha = 0.11f), CircleShape)
                }
            )
            .pressable(scaleDown = 0.93f, onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 8.dp)
    ) {
        T(label, Type.ButtonSmall.copy(fontSize = 11.5.sp), if (primary) Ink.Base else Ink.Text)
    }
}

@Composable
private fun SpinningGlyph(spinning: Boolean) {
    if (spinning) {
        val transition = rememberInfiniteTransition(label = "spin")
        val angle by transition.animateFloat(
            initialValue = 0f,
            targetValue = 360f,
            animationSpec = infiniteRepeatable(
                animation = tween(900, easing = LinearEasing),
                repeatMode = RepeatMode.Restart,
            ),
            label = "angle",
        )
        GlyphIcon(
            Glyph.Refresh,
            Ink.Mint,
            size = 18.dp,
            modifier = Modifier.graphicsLayer { rotationZ = angle },
        )
    } else {
        GlyphIcon(Glyph.Refresh, Ink.TextDim, size = 18.dp)
    }
}

@Composable
private fun NoAppsCard(
    selfVersion: String,
    selfPackage: String,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .background(Ink.Surface.copy(alpha = 0.78f))
            .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(22.dp))
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier
                    .size(46.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Ink.Mint.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) {
                GlyphIcon(Glyph.Box, Ink.Mint, size = 21.dp)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                T("OG BAAZIGAR", Type.BodyStrong, Ink.Text)
                Spacer(Modifier.height(2.dp))
                T(
                    "v$selfVersion  ·  $selfPackage",
                    Type.Caption,
                    Ink.TextFaint,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                GlyphIcon(Glyph.Check, Ink.Mint, size = 12.dp, strokeWidth = 2.2f)
                Spacer(Modifier.width(4.dp))
                T("Latest", Type.Caption.copy(fontSize = 11.sp), Ink.TextDim)
            }
        }
        Spacer(Modifier.height(13.dp))
        Hairline()
        Spacer(Modifier.height(12.dp))
        T(
            "No crew apps are published yet. When a new build lands in the public catalogue, it appears here — for every install, at the same time.",
            Type.Body.copy(fontSize = 13.5.sp, lineHeight = 20.sp),
            Ink.TextDim,
        )
    }
}

@Composable
private fun CatalogueCard(
    feed: StoreFeed,
    checking: Boolean,
    onCheck: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .background(Ink.Surface.copy(alpha = 0.78f))
            .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(22.dp))
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            GlyphIcon(Glyph.Globe, Ink.Cyan, size = 18.dp)
            Spacer(Modifier.width(8.dp))
            T("Public catalogue", Type.BodyStrong, Ink.Text, modifier = Modifier.weight(1f))
            Box(
                Modifier
                    .size(6.dp)
                    .background(if (checking) Ink.Amber else Ink.Mint, CircleShape)
            )
            Spacer(Modifier.width(5.dp))
            T(if (checking) "Syncing" else "Live", Type.Caption.copy(fontSize = 10.5.sp), Ink.TextFaint)
        }
        Spacer(Modifier.height(9.dp))
        T(
            "${feed.projects.size} projects  ·  ${formatCount(feed.stats?.downloads ?: 0)} downloads  ·  feed ${relativeDate(feed.generatedAt)}",
            Type.Caption,
            Ink.TextDim,
        )
        Spacer(Modifier.height(12.dp))
        Row(
            Modifier
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.06f))
                .border(0.7.dp, Color.White.copy(alpha = 0.10f), CircleShape)
                .pressable(enabled = !checking, scaleDown = 0.95f, onClick = onCheck)
                .padding(horizontal = 13.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlyphIcon(
                Glyph.Refresh,
                if (checking) Ink.TextFaint else Ink.TextDim,
                size = 13.dp,
                strokeWidth = 2f,
            )
            Spacer(Modifier.width(6.dp))
            T(
                if (checking) "Checking…" else "Check for updates",
                Type.ButtonSmall.copy(fontSize = 11.5.sp),
                if (checking) Ink.TextFaint else Ink.Text,
            )
        }
    }
}

@Composable
private fun HowItWorks(modifier: Modifier = Modifier) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .border(0.8.dp, Color.White.copy(alpha = 0.06f), RoundedCornerShape(22.dp))
            .padding(16.dp)
    ) {
        T("HOW UPDATES WORK", Type.Micro, Ink.TextFaint)
        Spacer(Modifier.height(12.dp))
        HowStep(Glyph.Shield, "Official sources", "Every project links to the build its creator published. No mirrors.")
        Spacer(Modifier.height(11.dp))
        HowStep(Glyph.Globe, "One public catalogue", "Every install reads the same document, so releases are never held back per user.")
        Spacer(Modifier.height(11.dp))
        HowStep(Glyph.Download, "Android owns the file", "Downloads go through the system manager. Installing is always your choice.")
    }
}

@Composable
private fun HowStep(glyph: Glyph, title: String, body: String) {
    Row(verticalAlignment = Alignment.Top) {
        Box(
            Modifier
                .size(28.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(Color.White.copy(alpha = 0.05f)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(glyph, Ink.TextDim, size = 14.dp, strokeWidth = 1.8f)
        }
        Spacer(Modifier.width(10.dp))
        Column {
            T(title, Type.ButtonSmall.copy(fontSize = 12.5.sp), Ink.Text)
            Spacer(Modifier.height(2.dp))
            T(body, Type.Caption, Ink.TextFaint)
        }
    }
}
