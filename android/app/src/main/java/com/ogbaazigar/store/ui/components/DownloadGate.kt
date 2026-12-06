package com.ogbaazigar.store.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.ui.formatBytes
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

/**
 * Everything needed to describe one pending download, whether it is a mod
 * from the catalogue or an APK from the crew's own app feed.
 */
data class GateRequest(
    val title: String,
    val version: String,
    val fileName: String,
    val sizeBytes: Long,
    val url: String,
    val accent: Color = Ink.Mint,
    val isApk: Boolean = false,
)

@Composable
fun DownloadGateSheet(
    request: GateRequest,
    initialDontAsk: Boolean,
    onDismiss: () -> Unit,
    onConfirm: (dontAsk: Boolean) -> Unit,
) {
    var dontAsk by remember(request.url) { mutableStateOf(initialDontAsk) }
    val accent = if (request.isApk) Ink.Cyan else request.accent

    Box(
        Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.58f))
            .clickable(onClick = onDismiss)
    ) {
        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp))
                .background(Ink.BaseLift)
                .background(
                    Brush.verticalGradient(
                        0f to Ink.SurfaceLift.copy(alpha = 0.65f),
                        0.45f to Ink.BaseLift,
                        1f to Ink.BaseLift,
                    )
                )
                .border(
                    0.8.dp,
                    Color.White.copy(alpha = 0.10f),
                    RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp),
                )
                .clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = null,
                    onClick = {},
                )
                .navigationBarsPadding()
                .padding(start = 22.dp, end = 22.dp, top = 10.dp, bottom = 16.dp)
        ) {
            Box(
                Modifier
                    .align(Alignment.CenterHorizontally)
                    .width(38.dp)
                    .height(4.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.18f))
            )

            Spacer(Modifier.height(18.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .size(50.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(accent.copy(alpha = 0.12f))
                        .border(0.7.dp, accent.copy(alpha = 0.24f), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    GlyphIcon(
                        if (request.isApk) Glyph.Box else Glyph.Download,
                        accent,
                        size = 22.dp,
                        strokeWidth = 1.9f,
                    )
                }
                Spacer(Modifier.width(13.dp))
                Column(Modifier.weight(1f)) {
                    T(
                        "READY TO DOWNLOAD",
                        Type.Micro.copy(letterSpacing = 1.4.sp, fontSize = 9.5.sp),
                        accent,
                    )
                    Spacer(Modifier.height(4.dp))
                    T(
                        request.title,
                        Type.Headline,
                        Ink.Text,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Box(
                    Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.06f))
                        .pressable(scaleDown = 0.9f, onClick = onDismiss),
                    contentAlignment = Alignment.Center,
                ) {
                    GlyphIcon(Glyph.Close, Ink.TextDim, size = 13.dp, strokeWidth = 2.1f)
                }
            }

            Spacer(Modifier.height(16.dp))
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color.White.copy(alpha = 0.045f))
                    .border(0.7.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 11.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                GlyphIcon(Glyph.Tag, Ink.TextFaint, size = 14.dp)
                Spacer(Modifier.width(8.dp))
                Column(Modifier.weight(1f)) {
                    T(
                        request.fileName.ifBlank { "Release file" },
                        Type.ButtonSmall.copy(fontSize = 12.sp),
                        Ink.TextDim,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    if (request.version.isNotBlank()) {
                        Spacer(Modifier.height(1.dp))
                        T(request.version, Type.Caption.copy(fontSize = 10.5.sp), Ink.TextFaint)
                    }
                }
                if (request.sizeBytes > 0) {
                    Spacer(Modifier.width(8.dp))
                    T(
                        formatBytes(request.sizeBytes),
                        Type.Numeric.copy(fontSize = 12.5.sp),
                        Ink.TextDim,
                    )
                }
            }

            Spacer(Modifier.height(16.dp))
            GatePoint(
                glyph = Glyph.Shield,
                accent = Ink.Mint,
                title = "Official source",
                body = "The link is the one its creator published — no redirects or mirrors.",
            )
            Spacer(Modifier.height(11.dp))
            GatePoint(
                glyph = Glyph.Download,
                accent = Ink.Cyan,
                title = "Android handles the file",
                body = "It lands in Downloads/OG BAAZIGAR and keeps downloading if you leave.",
            )
            Spacer(Modifier.height(11.dp))
            GatePoint(
                glyph = if (request.isApk) Glyph.Box else Glyph.Bolt,
                accent = Ink.Amber,
                title = if (request.isApk) "Installing is your call" else "You install it yourself",
                body = if (request.isApk) {
                    "Android will ask you to allow installs from OG BAAZIGAR the first time."
                } else {
                    "Move the file into the game's folder through the usual loader."
                },
            )

            Spacer(Modifier.height(18.dp))
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .clickable { dontAsk = !dontAsk }
                    .padding(vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(21.dp)
                        .clip(RoundedCornerShape(7.dp))
                        .background(if (dontAsk) Ink.Mint else Color.White.copy(alpha = 0.05f))
                        .border(
                            0.8.dp,
                            if (dontAsk) Ink.Mint else Color.White.copy(alpha = 0.18f),
                            RoundedCornerShape(7.dp),
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    if (dontAsk) {
                        GlyphIcon(Glyph.Check, Ink.Base, size = 12.dp, strokeWidth = 2.6f)
                    }
                }
                Spacer(Modifier.width(10.dp))
                BasicText(
                    text = "Don't show this before downloads",
                    style = Type.Caption.copy(color = Ink.TextDim),
                )
            }

            Spacer(Modifier.height(18.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .height(52.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.055f))
                        .border(0.8.dp, Color.White.copy(alpha = 0.11f), CircleShape)
                        .pressable(scaleDown = 0.96f, onClick = onDismiss)
                        .padding(horizontal = 22.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    T("Cancel", Type.Button, Ink.TextDim)
                }
                Spacer(Modifier.width(10.dp))
                Box(
                    Modifier
                        .weight(1f)
                        .height(52.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.verticalGradient(
                                listOf(Color(0xFF6DF9A8), Color(0xFF29D978), Ink.MintDeep)
                            )
                        )
                        .border(0.7.dp, Color.White.copy(alpha = 0.40f), CircleShape)
                        .pressable(scaleDown = 0.97f) { onConfirm(dontAsk) },
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        GlyphIcon(Glyph.Download, Ink.Base, size = 17.dp, strokeWidth = 2.1f)
                        Spacer(Modifier.width(8.dp))
                        T("Download", Type.Button, Ink.Base)
                    }
                }
            }
        }
    }
}

@Composable
private fun GatePoint(
    glyph: Glyph,
    accent: Color,
    title: String,
    body: String,
) {
    Row(verticalAlignment = Alignment.Top) {
        Box(
            Modifier
                .size(30.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(accent.copy(alpha = 0.08f)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(glyph, accent, size = 14.dp, strokeWidth = 1.9f)
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            T(title, Type.ButtonSmall.copy(fontSize = 12.5.sp), Ink.Text)
            Spacer(Modifier.height(2.dp))
            T(body, Type.Caption.copy(fontSize = 11.5.sp, lineHeight = 16.sp), Ink.TextFaint)
        }
    }
}
