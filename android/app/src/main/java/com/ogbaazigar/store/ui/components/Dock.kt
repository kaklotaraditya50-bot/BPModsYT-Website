package com.ogbaazigar.store.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kyant.backdrop.Backdrop
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

enum class StoreTab(val label: String, val glyph: Glyph) {
    Home("Store", Glyph.Home),
    Browse("Browse", Glyph.Compass),
    Updates("Updates", Glyph.Updates),
    Crew("Crew", Glyph.Crew),
}

@Composable
fun StoreDock(
    backdrop: Backdrop,
    selected: StoreTab,
    onSelect: (StoreTab) -> Unit,
    modifier: Modifier = Modifier,
    updateBadge: Int = 0,
) {
    Box(
        modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(start = 22.dp, end = 22.dp, top = 10.dp, bottom = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        GlassSurface(
            backdrop = backdrop,
            modifier = Modifier
                .widthIn(max = 430.dp)
                .fillMaxWidth()
                .height(72.dp),
            shape = RoundedCornerShape(36.dp),
            blurRadius = 22.dp,
            refraction = 24.dp,
            refractionAmount = 30.dp,
            gloss = 0.13f,
        ) {
            Row(
                Modifier
                    .fillMaxSize()
                    .padding(7.dp),
                horizontalArrangement = Arrangement.spacedBy(2.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StoreTab.entries.forEach { tab ->
                    DockItem(
                        tab = tab,
                        selected = tab == selected,
                        badge = if (tab == StoreTab.Updates) updateBadge else 0,
                        onClick = { onSelect(tab) },
                        modifier = Modifier.weight(1f),
                    )
                }
            }
        }
    }
}

@Composable
private fun DockItem(
    tab: StoreTab,
    selected: Boolean,
    badge: Int,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val tint by animateColorAsState(
        targetValue = if (selected) Ink.Text else Ink.TextFaint,
        label = "dockTint",
    )
    val iconScale by animateFloatAsState(
        targetValue = if (selected) 1.06f else 1f,
        label = "dockScale",
    )
    val shape = RoundedCornerShape(29.dp)

    Box(
        modifier
            .fillMaxHeight()
            .clip(shape)
            .then(
                if (selected) {
                    Modifier
                        .background(
                            Brush.verticalGradient(
                                listOf(
                                    Ink.Mint.copy(alpha = 0.16f),
                                    Ink.Mint.copy(alpha = 0.035f),
                                )
                            )
                        )
                        .border(0.7.dp, Ink.Mint.copy(alpha = 0.20f), shape)
                } else {
                    Modifier
                }
            )
            .pressable(scaleDown = 0.94f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box {
                GlyphIcon(
                    glyph = tab.glyph,
                    tint = if (selected) Ink.Mint else tint,
                    size = 21.dp,
                    modifier = Modifier.graphicsLayer {
                        scaleX = iconScale
                        scaleY = iconScale
                    },
                )
                if (badge > 0) {
                    Box(
                        Modifier
                            .align(Alignment.TopEnd)
                            .offset(x = 5.dp, y = (-3).dp)
                            .size(7.dp)
                            .background(Ink.Amber, CircleShape)
                    )
                }
            }
            Spacer(Modifier.height(4.dp))
            T(
                tab.label,
                Type.ButtonSmall.copy(fontSize = 9.5.sp, letterSpacing = 0.2.sp),
                if (selected) Ink.Text else Ink.TextFaint,
                maxLines = 1,
            )
        }
    }
}

/** Space every scrolling screen leaves so the dock never covers content. */
val DockSpace = 138.dp

/** The toast/pill used for download feedback. Static glass, no backdrop needed. */
@Composable
fun StoreToast(text: String, modifier: Modifier = Modifier, accent: Color = Ink.Mint) {
    Row(
        modifier
            .clip(CircleShape)
            .background(Ink.BaseLift.copy(alpha = 0.92f))
            .border(0.8.dp, Color.White.copy(alpha = 0.14f), CircleShape)
            .padding(horizontal = 16.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(7.dp)
                .background(accent, CircleShape)
        )
        Spacer(Modifier.size(9.dp))
        T(text, Type.Label, Ink.Text, maxLines = 2)
    }
}
