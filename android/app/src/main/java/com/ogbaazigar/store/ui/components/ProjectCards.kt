package com.ogbaazigar.store.ui.components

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
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.ui.accentOf
import com.ogbaazigar.store.ui.formatBytes
import com.ogbaazigar.store.ui.formatCount
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

/* -------------------------------------------------------------------------- */
/*  Hero poster                                                               */
/* -------------------------------------------------------------------------- */

@Composable
fun HeroCard(
    project: Project,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val accent = accentOf(project.accent)
    val transition = rememberInfiniteTransition(label = "hero")
    val zoom by transition.animateFloat(
        initialValue = 1f,
        targetValue = 1.055f,
        animationSpec = infiniteRepeatable(
            animation = tween(22000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "zoom",
    )
    val shape = RoundedCornerShape(30.dp)

    Box(
        modifier
            .fillMaxWidth()
            .height(340.dp)
            .clip(shape)
            .background(
                Brush.linearGradient(
                    colors = listOf(
                        accent.copy(alpha = 0.34f),
                        Ink.SurfaceLift,
                        Ink.Base,
                    )
                )
            )
            .border(0.8.dp, Color.White.copy(alpha = 0.10f), shape)
            .pressable(scaleDown = 0.985f, onClick = onOpen)
    ) {
        // The artwork sits inside a branded poster, so transparent SVGs and
        // wide banners both read as intentional.
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    scaleX = zoom
                    scaleY = zoom
                }
        ) {
            StoreImage(
                url = project.bannerUrl.ifBlank { project.artUrl },
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 20.dp, bottom = 92.dp),
                contentScale = ContentScale.Fit,
                fallback = accent.copy(alpha = 0.30f),
                fallbackLabel = project.name,
            )
        }

        // Scrims.
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0f to Ink.Base.copy(alpha = 0.42f),
                        0.34f to Color.Transparent,
                        0.62f to Ink.Base.copy(alpha = 0.30f),
                        1f to Ink.Base.copy(alpha = 0.94f),
                    )
                )
        )

        Column(
            Modifier
                .fillMaxSize()
                .padding(18.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Row(
                    Modifier
                        .clip(CircleShape)
                        .background(Ink.Base.copy(alpha = 0.48f))
                        .border(0.7.dp, Color.White.copy(alpha = 0.16f), CircleShape)
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier
                            .size(6.dp)
                            .background(accent, CircleShape)
                    )
                    Spacer(Modifier.width(6.dp))
                    T(
                        project.categoryName.ifBlank { "Featured" }.uppercase(),
                        Type.Micro.copy(letterSpacing = 1.1.sp, fontSize = 9.5.sp),
                        Ink.Text,
                        maxLines = 1,
                    )
                }
                Spacer(Modifier.weight(1f))
                Row(
                    Modifier
                        .clip(CircleShape)
                        .background(Ink.Base.copy(alpha = 0.48f))
                        .border(0.7.dp, Color.White.copy(alpha = 0.16f), CircleShape)
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GlyphIcon(Glyph.Download, Ink.TextDim, size = 12.dp, strokeWidth = 2.1f)
                    Spacer(Modifier.width(5.dp))
                    T(formatCount(project.downloads), Type.ButtonSmall, Ink.Text, maxLines = 1)
                }
            }

            Spacer(Modifier.weight(1f))

            T(
                listOf(project.gameShort.ifBlank { project.gameName }, project.version)
                    .filter { it.isNotBlank() }
                    .joinToString("  ·  ")
                    .uppercase(),
                Type.Micro.copy(letterSpacing = 1.2.sp),
                Ink.TextDim,
                maxLines = 1,
            )
            Spacer(Modifier.height(7.dp))
            T(
                project.name,
                Type.Display.copy(fontSize = 32.sp, lineHeight = 35.sp),
                Ink.Text,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(7.dp))
            T(
                project.summary,
                Type.Body.copy(fontSize = 14.sp, lineHeight = 20.sp),
                Ink.TextDim,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(14.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Row(
                    Modifier
                        .clip(CircleShape)
                        .background(Ink.Mint)
                        .padding(horizontal = 14.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    T("Open", Type.ButtonSmall, Ink.Base, maxLines = 1)
                    Spacer(Modifier.width(5.dp))
                    GlyphIcon(Glyph.ChevronRight, Ink.Base, size = 12.dp, strokeWidth = 2.2f)
                }
                Spacer(Modifier.width(12.dp))
                if (project.rating > 0) {
                    GlyphIcon(Glyph.Star, Ink.Amber, size = 13.dp)
                    Spacer(Modifier.width(5.dp))
                    T(
                        String.format(java.util.Locale.US, "%.1f", project.rating),
                        Type.ButtonSmall,
                        Ink.Text,
                        maxLines = 1,
                    )
                    Spacer(Modifier.width(12.dp))
                }
                T(
                    project.authorName.ifBlank { project.author },
                    Type.Caption,
                    Ink.TextDim,
                    maxLines = 1,
                )
            }
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Rail tile                                                                 */
/* -------------------------------------------------------------------------- */

@Composable
fun ProjectTile(
    project: Project,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    width: androidx.compose.ui.unit.Dp = 176.dp,
) {
    val accent = accentOf(project.accent)
    val shape = RoundedCornerShape(24.dp)

    Column(
        modifier
            .width(width)
            .clip(shape)
            .background(Ink.Surface.copy(alpha = 0.78f))
            .border(0.8.dp, Color.White.copy(alpha = 0.075f), shape)
            .pressable(scaleDown = 0.972f, onClick = onOpen)
    ) {
        Box(
            Modifier
                .fillMaxWidth()
                .height(124.dp)
        ) {
            StoreImage(
                url = project.artUrl,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop,
                fallback = accent.copy(alpha = 0.35f),
                fallbackLabel = project.name,
            )
            Box(
                Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            0.55f to Color.Transparent,
                            1f to Ink.Surface.copy(alpha = 0.55f),
                        )
                    )
            )
            Box(
                Modifier
                    .align(Alignment.TopStart)
                    .padding(9.dp)
                    .clip(CircleShape)
                    .background(Ink.Base.copy(alpha = 0.55f))
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                T(
                    project.gameShort.ifBlank { "Crew pick" },
                    Type.Micro.copy(letterSpacing = 0.8.sp, fontSize = 8.5.sp),
                    Ink.TextDim,
                    maxLines = 1,
                )
            }
        }

        Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 10.dp, bottom = 12.dp)) {
            T(
                project.name,
                Type.CardTitle,
                Ink.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(3.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                T(
                    project.categoryName,
                    Type.Caption,
                    accent.copy(alpha = 0.9f),
                    maxLines = 1,
                    modifier = Modifier.weight(1f),
                    overflow = TextOverflow.Ellipsis,
                )
                GlyphIcon(Glyph.Download, Ink.TextFaint, size = 10.dp, strokeWidth = 2f)
                Spacer(Modifier.width(3.dp))
                T(formatCount(project.downloads), Type.Caption, Ink.TextDim, maxLines = 1)
            }
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Grid card                                                                 */
/* -------------------------------------------------------------------------- */

@Composable
fun ProjectGridCard(
    project: Project,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val accent = accentOf(project.accent)
    val shape = RoundedCornerShape(22.dp)

    Column(
        modifier
            .clip(shape)
            .background(Ink.Surface.copy(alpha = 0.78f))
            .border(0.8.dp, Color.White.copy(alpha = 0.07f), shape)
            .pressable(scaleDown = 0.968f, onClick = onOpen)
    ) {
        Box(
            Modifier
                .fillMaxWidth()
                .aspectRatio(1.22f)
        ) {
            StoreImage(
                url = project.artUrl,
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
                            0.6f to Color.Transparent,
                            1f to Ink.Surface.copy(alpha = 0.5f)
                        )
                    )
            )
            if (project.featured) {
                Box(
                    Modifier
                        .align(Alignment.TopStart)
                        .padding(9.dp)
                        .clip(CircleShape)
                        .background(Ink.Amber.copy(alpha = 0.16f))
                        .border(0.7.dp, Ink.Amber.copy(alpha = 0.28f), CircleShape)
                        .padding(horizontal = 7.dp, vertical = 3.dp)
                ) {
                    T("PICK", Type.Micro.copy(fontSize = 8.sp, letterSpacing = 1.sp), Ink.Amber)
                }
            }
        }

        Column(Modifier.padding(11.dp)) {
            T(
                project.name,
                Type.CardTitle.copy(fontSize = 14.5.sp),
                Ink.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(3.dp))
            T(
                project.categoryName,
                Type.Caption.copy(fontSize = 11.5.sp),
                accent.copy(alpha = 0.85f),
                maxLines = 1,
            )
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                GlyphIcon(Glyph.Download, Ink.TextFaint, size = 10.dp, strokeWidth = 2f)
                Spacer(Modifier.width(3.dp))
                T(formatCount(project.downloads), Type.Caption.copy(fontSize = 11.sp), Ink.TextDim, maxLines = 1)
                Spacer(Modifier.weight(1f))
                if (project.fileSize > 0) {
                    T(
                        formatBytes(project.fileSize),
                        Type.Caption.copy(fontSize = 10.5.sp),
                        Ink.TextFaint,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  List row                                                                  */
/* -------------------------------------------------------------------------- */

@Composable
fun ProjectRow(
    project: Project,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    trailingVersion: String? = null,
    showChevron: Boolean = true,
) {
    val accent = accentOf(project.accent)
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .pressable(scaleDown = 0.985f, onClick = onOpen)
            .padding(vertical = 8.dp, horizontal = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        ProjectIcon(project, size = 50.dp)
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            T(
                project.name,
                Type.BodyStrong,
                Ink.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                T(
                    project.categoryName,
                    Type.Caption,
                    Ink.TextFaint,
                    maxLines = 1,
                )
                Box(
                    Modifier
                        .padding(horizontal = 6.dp)
                        .size(2.5.dp)
                        .background(Ink.TextFaint, CircleShape)
                )
                T(
                    trailingVersion ?: project.version,
                    Type.Caption,
                    Ink.TextDim,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.widthIn(max = 150.dp),
                )
            }
        }
        Spacer(Modifier.width(10.dp))
        if (showChevron) {
            GlyphIcon(Glyph.ChevronRight, Ink.TextFaint, size = 16.dp)
        } else {
            Box(
                Modifier
                    .size(8.dp)
                    .background(accent, CircleShape)
            )
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Icon tile                                                                 */
/* -------------------------------------------------------------------------- */

@Composable
fun ProjectIcon(
    project: Project,
    modifier: Modifier = Modifier,
    size: androidx.compose.ui.unit.Dp = 56.dp,
) {
    val accent = accentOf(project.accent)
    val shape = RoundedCornerShape(size * 0.28f)
    Box(
        modifier
            .size(size)
            .clip(shape)
            .background(
                Brush.linearGradient(
                    listOf(accent.copy(alpha = 0.30f), Ink.SurfaceLift)
                )
            )
            .border(0.8.dp, Color.White.copy(alpha = 0.10f), shape),
        contentAlignment = Alignment.Center,
    ) {
        StoreImage(
            url = project.iconUrl,
            modifier = Modifier
                .fillMaxSize()
                .padding(3.dp),
            contentScale = ContentScale.Fit,
            fallback = Color.Transparent,
            fallbackLabel = if (project.iconUrl.isBlank()) project.name else null,
        )
    }
}
