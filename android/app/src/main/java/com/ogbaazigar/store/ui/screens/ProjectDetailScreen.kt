package com.ogbaazigar.store.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kyant.backdrop.backdrops.layerBackdrop
import com.kyant.backdrop.backdrops.rememberLayerBackdrop
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.ui.accentOf
import com.ogbaazigar.store.ui.components.ContentCard
import com.ogbaazigar.store.ui.components.GlassCircleButton
import com.ogbaazigar.store.ui.components.Hairline
import com.ogbaazigar.store.ui.components.PillButton
import com.ogbaazigar.store.ui.components.ProjectIcon
import com.ogbaazigar.store.ui.components.StoreImage
import com.ogbaazigar.store.ui.components.T
import com.ogbaazigar.store.ui.components.TinyTag
import com.ogbaazigar.store.ui.components.pressable
import com.ogbaazigar.store.ui.formatBytes
import com.ogbaazigar.store.ui.formatCount
import com.ogbaazigar.store.ui.formatDate
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.plainText
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

@Composable
fun ProjectDetailScreen(
    project: Project,
    onBack: () -> Unit,
    onDownload: (Project) -> Unit,
    onOpenUrl: (String) -> Unit,
    onShare: (Project) -> Unit,
) {
    val accent = accentOf(project.accent)
    val detailBackdrop = rememberLayerBackdrop {
        drawRect(Ink.Base)
        drawContent()
    }

    Box(
        Modifier
            .fillMaxSize()
            .background(Ink.Base)
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .layerBackdrop(detailBackdrop),
            contentPadding = PaddingValues(bottom = 150.dp),
        ) {
            item(key = "hero") {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(330.dp)
                ) {
                    StoreImage(
                        url = project.bannerUrl.ifBlank { project.artUrl },
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Crop,
                        fallback = accent.copy(alpha = 0.32f),
                        fallbackLabel = project.name,
                    )
                    Box(
                        Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    0f to Ink.Base.copy(alpha = 0.55f),
                                    0.30f to Color.Transparent,
                                    0.72f to Ink.Base.copy(alpha = 0.55f),
                                    1f to Ink.Base,
                                )
                            )
                    )
                }
            }

            item(key = "head") {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Row(
                            Modifier
                                .clip(CircleShape)
                                .background(accent.copy(alpha = 0.13f))
                                .border(0.7.dp, accent.copy(alpha = 0.30f), CircleShape)
                                .padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                Modifier
                                    .size(5.dp)
                                    .background(accent, CircleShape)
                            )
                            Spacer(Modifier.width(6.dp))
                            T(
                                project.categoryName.ifBlank { "Project" }.uppercase(),
                                Type.Micro.copy(letterSpacing = 1.1.sp, fontSize = 9.5.sp),
                                accent,
                                maxLines = 1,
                            )
                        }
                        if (project.featured) {
                            Spacer(Modifier.width(8.dp))
                            Row(
                                Modifier
                                    .clip(CircleShape)
                                    .background(Ink.Amber.copy(alpha = 0.12f))
                                    .padding(horizontal = 9.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                GlyphIcon(Glyph.Sparkle, Ink.Amber, size = 10.dp)
                                Spacer(Modifier.width(4.dp))
                                T(
                                    "CREW PICK",
                                    Type.Micro.copy(letterSpacing = 1.sp, fontSize = 9.sp),
                                    Ink.Amber,
                                    maxLines = 1,
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(12.dp))
                    Row(verticalAlignment = Alignment.Top) {
                        ProjectIcon(project, size = 64.dp)
                        Spacer(Modifier.width(13.dp))
                        Column(Modifier.weight(1f)) {
                            T(
                                project.name,
                                Type.Display.copy(fontSize = 30.sp, lineHeight = 33.sp),
                                Ink.Text,
                                maxLines = 3,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Spacer(Modifier.height(5.dp))
                            T(
                                listOf(
                                    project.authorName.ifBlank { project.author },
                                    project.gameShort.ifBlank { project.gameName },
                                ).filter { it.isNotBlank() }.joinToString("  ·  "),
                                Type.Caption,
                                Ink.TextDim,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    Spacer(Modifier.height(16.dp))
                    if (project.summary.isNotBlank()) {
                        T(
                            project.summary,
                            Type.Body.copy(fontSize = 15.5.sp, lineHeight = 24.sp),
                            Ink.TextDim,
                        )
                        Spacer(Modifier.height(16.dp))
                    }

                    Row(
                        Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .background(Ink.Surface.copy(alpha = 0.76f))
                            .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(20.dp))
                            .padding(vertical = 13.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        DetailStat(
                            value = formatCount(project.downloads),
                            label = "downloads",
                            modifier = Modifier.weight(1f),
                        )
                        StatDivider()
                        DetailStat(
                            value = if (project.rating > 0) {
                                String.format(java.util.Locale.US, "%.1f", project.rating)
                            } else {
                                "—"
                            },
                            label = if (project.ratingCount > 0) {
                                "${formatCount(project.ratingCount.toLong())} ratings"
                            } else {
                                "rating"
                            },
                            modifier = Modifier.weight(1f),
                            valueColor = if (project.rating > 0) Ink.Amber else Ink.Text,
                        )
                        StatDivider()
                        DetailStat(
                            value = project.version.ifBlank { "—" },
                            label = if (project.fileSize > 0) formatBytes(project.fileSize) else "version",
                            modifier = Modifier.weight(1f),
                        )
                    }

                    if (project.tags.isNotEmpty()) {
                        Spacer(Modifier.height(14.dp))
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(project.tags.distinct(), key = { "tag-$it" }) { tag ->
                                TinyTag(tag, accent = Ink.TextDim)
                            }
                        }
                    }
                }
            }

            if (project.screenshots.isNotEmpty()) {
                item(key = "screensHeader") {
                    Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 30.dp)) {
                        T("Screens", Type.Headline, Ink.Text)
                        Spacer(Modifier.height(4.dp))
                        T(
                            "Straight from the creator's build.",
                            Type.Caption,
                            Ink.TextFaint,
                        )
                    }
                }
                item(key = "screens") {
                    LazyRow(
                        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 13.dp),
                        horizontalArrangement = Arrangement.spacedBy(11.dp),
                    ) {
                        items(project.screenshots, key = { it }) { url ->
                            Box(
                                Modifier
                                    .width(258.dp)
                                    .height(150.dp)
                                    .clip(RoundedCornerShape(20.dp))
                                    .background(Ink.SurfaceLift)
                                    .border(0.8.dp, Color.White.copy(alpha = 0.09f), RoundedCornerShape(20.dp))
                            ) {
                                StoreImage(
                                    url = url,
                                    modifier = Modifier.fillMaxSize(),
                                    contentScale = ContentScale.Crop,
                                    fallback = accent.copy(alpha = 0.25f),
                                )
                            }
                        }
                    }
                }
            }

            if (project.description.isNotBlank()) {
                item(key = "about") {
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .padding(start = 20.dp, end = 20.dp, top = 30.dp)
                    ) {
                        T("About this project", Type.Headline, Ink.Text)
                        Spacer(Modifier.height(9.dp))
                        T(
                            plainText(project.description),
                            Type.Body.copy(fontSize = 14.5.sp, lineHeight = 23.sp),
                            Ink.TextDim,
                        )
                    }
                }
            }

            val instructions = plainText(project.installInstructions).trim()
            if (instructions.isNotBlank()) {
                item(key = "install") {
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .padding(start = 20.dp, end = 20.dp, top = 26.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(Ink.Mint.copy(alpha = 0.055f))
                            .border(0.8.dp, Ink.Mint.copy(alpha = 0.14f), RoundedCornerShape(22.dp))
                            .padding(16.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            GlyphIcon(Glyph.Bolt, Ink.Mint, size = 16.dp)
                            Spacer(Modifier.width(8.dp))
                            T("HOW TO INSTALL", Type.Micro.copy(letterSpacing = 1.3.sp), Ink.Mint)
                        }
                        Spacer(Modifier.height(10.dp))
                        T(
                            instructions,
                            Type.Body.copy(fontSize = 13.5.sp, lineHeight = 21.sp),
                            Ink.TextDim,
                        )
                    }
                }
            }

            item(key = "file") {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(start = 20.dp, end = 20.dp, top = 26.dp)
                ) {
                    T("The file", Type.Headline, Ink.Text)
                    Spacer(Modifier.height(10.dp))
                    ContentCard {
                        Column(Modifier.padding(14.dp)) {
                            FileRow(
                                label = "Build",
                                value = project.version.ifBlank { "Latest release" },
                            )
                            if (project.fileSize > 0) {
                                Hairline(Modifier.padding(vertical = 10.dp))
                                FileRow(label = "Size", value = formatBytes(project.fileSize))
                            }
                            if (project.fileName.isNotBlank()) {
                                Hairline(Modifier.padding(vertical = 10.dp))
                                FileRow(label = "File", value = project.fileName)
                            }
                            if (project.license.isNotBlank()) {
                                Hairline(Modifier.padding(vertical = 10.dp))
                                FileRow(label = "License", value = project.license)
                            }
                            if (project.publishedAt.isNotBlank()) {
                                Hairline(Modifier.padding(vertical = 10.dp))
                                FileRow(label = "Published", value = formatDate(project.publishedAt))
                            }
                        }
                    }
                }
            }

            if (project.sourceUrl.isNotBlank() || project.author.isNotBlank()) {
                item(key = "source") {
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .padding(start = 20.dp, end = 20.dp, top = 12.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .pressable(
                                enabled = project.sourceUrl.isNotBlank(),
                                scaleDown = 0.985f,
                            ) {
                                if (project.sourceUrl.isNotBlank()) onOpenUrl(project.sourceUrl)
                            }
                            .padding(horizontal = 14.dp, vertical = 13.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        GlyphIcon(Glyph.Link, Ink.TextDim, size = 16.dp, strokeWidth = 1.8f)
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            T("Source & creator", Type.ButtonSmall.copy(fontSize = 12.5.sp), Ink.Text)
                            Spacer(Modifier.height(2.dp))
                            T(
                                project.sourceUrl.ifBlank {
                                    project.authorName.ifBlank { project.author }
                                },
                                Type.Caption,
                                Ink.TextFaint,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        if (project.sourceUrl.isNotBlank()) {
                            GlyphIcon(Glyph.ArrowUpRight, Ink.TextFaint, size = 15.dp)
                        }
                    }
                }
            }

            item(key = "footer") {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(top = 28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        GlyphIcon(Glyph.Shield, Ink.Mint.copy(alpha = 0.8f), size = 12.dp)
                        Spacer(Modifier.width(5.dp))
                        T(
                            "LINKED TO THE OFFICIAL SOURCE",
                            Type.Micro.copy(letterSpacing = 1.3.sp),
                            Ink.TextFaint.copy(alpha = 0.8f),
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    T(
                        "OG BAAZIGAR",
                        Type.Micro.copy(letterSpacing = 2.2.sp),
                        Ink.TextFaint.copy(alpha = 0.55f),
                    )
                }
            }
        }

        // Floating chrome above the artwork.
        Row(
            Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlassCircleButton(
                glyph = Glyph.Back,
                backdrop = detailBackdrop,
                onClick = onBack,
            )
            Spacer(Modifier.weight(1f))
            GlassCircleButton(
                glyph = Glyph.Share,
                backdrop = detailBackdrop,
                onClick = { onShare(project) },
            )
        }

        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        0f to Color.Transparent,
                        0.42f to Ink.Base.copy(alpha = 0.92f),
                        1f to Ink.Base,
                    )
                )
                .navigationBarsPadding()
                .padding(start = 20.dp, end = 20.dp, top = 26.dp, bottom = 12.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    T(
                        if (project.fileSize > 0) formatBytes(project.fileSize) else "Official build",
                        Type.Numeric.copy(fontSize = 15.sp),
                        Ink.Text,
                    )
                    Spacer(Modifier.height(2.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        GlyphIcon(Glyph.Check, Ink.Mint, size = 11.dp, strokeWidth = 2.2f)
                        Spacer(Modifier.width(4.dp))
                        T(
                            "Direct from the creator",
                            Type.Caption.copy(fontSize = 11.sp),
                            Ink.TextFaint,
                        )
                    }
                }
                PillButton(
                    text = "Download",
                    backdrop = detailBackdrop,
                    onClick = { onDownload(project) },
                    glyph = Glyph.Download,
                    height = 52.dp,
                )
            }
        }
    }
}

@Composable
private fun DetailStat(
    value: String,
    label: String,
    modifier: Modifier = Modifier,
    valueColor: Color = Ink.Text,
) {
    Column(
        modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        T(value, Type.Numeric.copy(fontSize = 16.sp), valueColor, maxLines = 1)
        Spacer(Modifier.height(2.dp))
        T(
            label,
            Type.Caption.copy(fontSize = 10.5.sp),
            Ink.TextFaint,
            maxLines = 1,
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun StatDivider() {
    Box(
        Modifier
            .width(0.7.dp)
            .height(26.dp)
            .background(Color.White.copy(alpha = 0.09f))
    )
}

@Composable
private fun FileRow(label: String, value: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        T(label, Type.Caption, Ink.TextFaint, modifier = Modifier.width(84.dp))
        T(
            value,
            Type.Caption.copy(fontSize = 12.5.sp),
            Ink.TextDim,
            modifier = Modifier.weight(1f),
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
    }
}
