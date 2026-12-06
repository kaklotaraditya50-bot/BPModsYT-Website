package com.ogbaazigar.store.ui.components

import android.os.Build
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.drawBackdrop
import com.kyant.backdrop.effects.blur
import com.kyant.backdrop.effects.lens
import com.kyant.backdrop.effects.vibrancy
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

/* -------------------------------------------------------------------------- */
/*  Text                                                                      */
/* -------------------------------------------------------------------------- */

@Composable
fun T(
    text: String,
    style: TextStyle = Type.Body,
    color: Color = Color.Unspecified,
    modifier: Modifier = Modifier,
    maxLines: Int = Int.MAX_VALUE,
    overflow: TextOverflow = TextOverflow.Clip,
    textAlign: TextAlign? = null,
) {
    val resolved = style.copy(
        color = if (color == Color.Unspecified) style.color else color
    ).let { base ->
        if (textAlign == null) base else base.copy(textAlign = textAlign)
    }
    BasicText(
        text = text,
        modifier = modifier,
        style = resolved,
        overflow = overflow,
        maxLines = maxLines,
    )
}

/* -------------------------------------------------------------------------- */
/*  Press feedback                                                            */
/* -------------------------------------------------------------------------- */

fun Modifier.pressable(
    enabled: Boolean = true,
    scaleDown: Float = 0.975f,
    onClick: () -> Unit,
): Modifier = composed {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) scaleDown else 1f,
        animationSpec = spring(dampingRatio = 0.72f, stiffness = 720f),
        label = "press",
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .clickable(
            interactionSource = interaction,
            indication = null,
            enabled = enabled,
            onClick = onClick,
        )
}

/* -------------------------------------------------------------------------- */
/*  Liquid glass                                                              */
/* -------------------------------------------------------------------------- */

/**
 * A true backdrop-sampled surface. Blur + refraction cost real GPU time, so
 * this is reserved for controls and chrome; content cards use [ContentCard].
 * On devices without RenderEffect support the scrim is darker so text stays
 * legible without any blur.
 */
@Composable
fun GlassSurface(
    backdrop: Backdrop,
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    scrim: Color = Color.Unspecified,
    blurRadius: Dp = 16.dp,
    refraction: Dp = 18.dp,
    refractionAmount: Dp = 26.dp,
    gloss: Float = 0.10f,
    content: @Composable BoxScope.() -> Unit = {},
) {
    val baseScrim = when {
        scrim != Color.Unspecified -> scrim
        Build.VERSION.SDK_INT >= 31 -> Ink.GlassSoft
        else -> Ink.GlassHeavy
    }

    Box(
        modifier
            .drawBackdrop(
                backdrop = backdrop,
                shape = { shape },
                effects = {
                    // RenderEffect blur starts at API 31; the runtime-shader
                    // lens starts at API 33. Below that the scrim alone has to
                    // carry the surface, or the device would crash.
                    if (Build.VERSION.SDK_INT >= 31) {
                        vibrancy()
                        blur(blurRadius.toPx())
                    }
                    if (Build.VERSION.SDK_INT >= 33 && refraction > 0.dp) {
                        lens(refraction.toPx(), refractionAmount.toPx())
                    }
                },
                onDrawSurface = {
                    drawRect(baseScrim)
                    if (gloss > 0f) {
                        drawRect(
                            Brush.verticalGradient(
                                0f to Color.White.copy(alpha = gloss),
                                0.55f to Color.White.copy(alpha = gloss * 0.12f),
                                1f to Color.Transparent,
                            )
                        )
                    }
                },
            )
            .clip(shape)
    ) {
        content()
        Box(
            Modifier
                .matchParentSize()
                .border(
                    width = 0.8.dp,
                    brush = Brush.linearGradient(
                        listOf(
                            Color.White.copy(alpha = 0.34f),
                            Color.White.copy(alpha = 0.10f),
                            Color.White.copy(alpha = 0.22f),
                        )
                    ),
                    shape = shape,
                )
        )
    }
}

/* -------------------------------------------------------------------------- */
/*  Frosted chrome (inside a sampled layer)                                   */
/* -------------------------------------------------------------------------- */

/**
 * Static frosted chrome for surfaces that live *inside* the sampled layer.
 * A drawBackdrop must never be a descendant of layerBackdrop with the same
 * backdrop: the layer would record content that samples itself, which is a
 * render loop (the library's SIGSEGV case). In-screen bars use this; the dock,
 * detail chrome and sheets sit outside the layer and use [GlassSurface].
 */
@Composable
fun FrostSurface(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    scrim: Color = Ink.GlassHeavy,
    gloss: Float = 0.10f,
    content: @Composable BoxScope.() -> Unit = {},
) {
    Box(
        modifier
            .clip(shape)
            .background(scrim)
            .background(
                Brush.verticalGradient(
                    0f to Color.White.copy(alpha = gloss),
                    0.55f to Color.White.copy(alpha = gloss * 0.12f),
                    1f to Color.Transparent,
                )
            )
    ) {
        content()
        Box(
            Modifier
                .matchParentSize()
                .border(
                    width = 0.8.dp,
                    brush = Brush.linearGradient(
                        listOf(
                            Color.White.copy(alpha = 0.30f),
                            Color.White.copy(alpha = 0.08f),
                            Color.White.copy(alpha = 0.18f),
                        )
                    ),
                    shape = shape,
                )
        )
    }
}

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                   */
/* -------------------------------------------------------------------------- */

enum class PillStyle { Primary, Glass, Quiet }

@Composable
fun PillButton(
    text: String,
    backdrop: Backdrop,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    glyph: Glyph? = null,
    style: PillStyle = PillStyle.Primary,
    enabled: Boolean = true,
    height: Dp = 50.dp,
) {
    val shape = CircleShape
    when (style) {
        PillStyle.Primary -> {
            Box(
                modifier
                    .height(height)
                    .shadow(
                        elevation = 16.dp,
                        shape = shape,
                        ambientColor = Ink.Mint.copy(alpha = 0.35f),
                        spotColor = Ink.Mint.copy(alpha = 0.30f),
                    )
                    .clip(shape)
                    .background(
                        Brush.verticalGradient(
                            listOf(Color(0xFF6DF9A8), Color(0xFF29D978), Ink.MintDeep)
                        )
                    )
                    .border(0.7.dp, Color.White.copy(alpha = 0.40f), shape)
                    .graphicsLayer { alpha = if (enabled) 1f else 0.45f }
                    .pressable(enabled = enabled, onClick = onClick)
                    .padding(horizontal = 22.dp),
                contentAlignment = Alignment.Center,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (glyph != null) {
                        GlyphIcon(glyph, Ink.Base, size = 17.dp, strokeWidth = 2.1f)
                        Spacer(Modifier.width(8.dp))
                    }
                    T(text, Type.Button, Ink.Base, maxLines = 1)
                }
            }
        }

        PillStyle.Glass, PillStyle.Quiet -> {
            Box(
                modifier
                    .height(height)
                    .graphicsLayer { alpha = if (enabled) 1f else 0.45f }
                    .pressable(enabled = enabled, onClick = onClick)
            ) {
                if (style == PillStyle.Glass) {
                    GlassSurface(
                        backdrop = backdrop,
                        modifier = Modifier.matchParentSize(),
                        shape = shape,
                        blurRadius = 12.dp,
                        refraction = 14.dp,
                        refractionAmount = 20.dp,
                        gloss = 0.12f,
                    )
                } else {
                    Box(
                        Modifier
                            .matchParentSize()
                            .clip(shape)
                            .background(Color.White.copy(alpha = 0.055f))
                            .border(0.8.dp, Color.White.copy(alpha = 0.10f), shape)
                    )
                }
                Row(
                    Modifier
                        .align(Alignment.Center)
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (glyph != null) {
                        GlyphIcon(
                            glyph,
                            if (style == PillStyle.Glass) Ink.Text else Ink.TextDim,
                            size = 17.dp,
                        )
                        Spacer(Modifier.width(8.dp))
                    }
                    T(
                        text,
                        Type.Button,
                        if (style == PillStyle.Glass) Ink.Text else Ink.TextDim,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

@Composable
fun GlassCircleButton(
    glyph: Glyph,
    backdrop: Backdrop,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 44.dp,
    tint: Color = Ink.Text,
) {
    Box(
        modifier
            .size(size)
            .pressable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        GlassSurface(
            backdrop = backdrop,
            modifier = Modifier.matchParentSize(),
            shape = CircleShape,
            blurRadius = 10.dp,
            refraction = 12.dp,
            refractionAmount = 16.dp,
            gloss = 0.14f,
        )
        GlyphIcon(glyph, tint, size = 20.dp)
    }
}

/* -------------------------------------------------------------------------- */
/*  Content surfaces (no refraction: cheap and calm)                          */
/* -------------------------------------------------------------------------- */

@Composable
fun ContentCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    tint: Color = Ink.Surface.copy(alpha = 0.82f),
    content: @Composable BoxScope.() -> Unit,
) {
    Box(
        modifier
            .clip(shape)
            .background(tint)
            .background(
                Brush.verticalGradient(
                    0f to Color.White.copy(alpha = 0.05f),
                    0.40f to Color.Transparent,
                    1f to Color.Black.copy(alpha = 0.10f),
                )
            )
            .border(0.8.dp, Color.White.copy(alpha = 0.075f), shape)
    ) {
        content()
    }
}

/* -------------------------------------------------------------------------- */
/*  Chips, tags, dividers                                                     */
/* -------------------------------------------------------------------------- */

@Composable
fun Chip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    accent: Color = Ink.Mint,
    count: Int? = null,
) {
    val bg = if (selected) accent.copy(alpha = 0.16f) else Color.White.copy(alpha = 0.055f)
    val line = if (selected) accent.copy(alpha = 0.38f) else Color.White.copy(alpha = 0.09f)

    Row(
        modifier
            .height(34.dp)
            .clip(CircleShape)
            .background(bg)
            .border(0.8.dp, line, CircleShape)
            .pressable(scaleDown = 0.96f, onClick = onClick)
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        T(
            label,
            Type.ButtonSmall,
            if (selected) Ink.Text else Ink.TextDim,
            maxLines = 1,
        )
        if (count != null) {
            Spacer(Modifier.width(6.dp))
            T(
                count.toString(),
                Type.ButtonSmall,
                if (selected) accent else Ink.TextFaint,
                maxLines = 1,
            )
        }
    }
}

@Composable
fun TinyTag(text: String, modifier: Modifier = Modifier, accent: Color = Ink.TextFaint) {
    Box(
        modifier
            .clip(RoundedCornerShape(7.dp))
            .background(Color.White.copy(alpha = 0.06f))
            .padding(horizontal = 7.dp, vertical = 3.dp)
    ) {
        T(text, Type.Micro.copy(letterSpacing = 0.9.sp, fontSize = 9.sp), accent, maxLines = 1)
    }
}

@Composable
fun Hairline(modifier: Modifier = Modifier, color: Color = Ink.Hairline) {
    Box(
        modifier
            .height(0.7.dp)
            .background(color)
    )
}

/* -------------------------------------------------------------------------- */
/*  Artwork                                                                   */
/* -------------------------------------------------------------------------- */

@Composable
fun StoreImage(
    url: String,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Crop,
    fallback: Color = Ink.SurfaceLift,
    fallbackLabel: String? = null,
) {
    Box(
        modifier
            .background(
                Brush.linearGradient(
                    listOf(fallback.copy(alpha = 0.9f), Ink.Base)
                )
            ),
        contentAlignment = Alignment.Center,
    ) {
        if (!fallbackLabel.isNullOrBlank()) {
            T(
                fallbackLabel.trim().take(1).uppercase(),
                Type.Title,
                Ink.Text.copy(alpha = 0.35f),
            )
        }
        if (url.isNotBlank()) {
            AsyncImage(
                model = url,
                contentDescription = null,
                contentScale = contentScale,
                modifier = Modifier.fillMaxSize(),
            )
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Headers                                                                   */
/* -------------------------------------------------------------------------- */

@Composable
fun ScreenHeader(
    kicker: String,
    title: String,
    modifier: Modifier = Modifier,
    trailing: @Composable RowScope.() -> Unit = {},
) {
    Row(
        modifier,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            T(kicker.uppercase(), Type.Micro, Ink.TextFaint)
            Spacer(Modifier.height(3.dp))
            T(title, Type.Display, Ink.Text)
        }
        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            content = trailing,
        )
    }
}

@Composable
fun SectionHeader(
    title: String,
    modifier: Modifier = Modifier,
    action: String? = null,
    onAction: (() -> Unit)? = null,
) {
    Row(
        modifier,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        T(title, Type.Headline, Ink.Text, modifier = Modifier.weight(1f))
        if (action != null && onAction != null) {
            Row(
                Modifier.pressable(scaleDown = 0.94f, onClick = onAction),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                T(action, Type.ButtonSmall, Ink.TextDim, maxLines = 1)
                Spacer(Modifier.width(3.dp))
                GlyphIcon(Glyph.ChevronRight, Ink.TextFaint, size = 13.dp)
            }
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Empty state                                                               */
/* -------------------------------------------------------------------------- */

@Composable
fun EmptyPanel(
    title: String,
    body: String,
    glyph: Glyph,
    modifier: Modifier = Modifier,
    accent: Color = Ink.Mint,
    action: (@Composable () -> Unit)? = null,
) {
    Column(
        modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(
            Modifier
                .size(78.dp)
                .clip(RoundedCornerShape(26.dp))
                .background(accent.copy(alpha = 0.08f))
                .border(0.8.dp, accent.copy(alpha = 0.20f), RoundedCornerShape(26.dp)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(glyph, accent, size = 32.dp, strokeWidth = 1.7f)
        }
        Spacer(Modifier.height(20.dp))
        T(title, Type.Headline, Ink.Text, textAlign = TextAlign.Center)
        Spacer(Modifier.height(7.dp))
        T(
            body,
            Type.Body,
            Ink.TextDim,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 16.dp),
        )
        if (action != null) {
            Spacer(Modifier.height(20.dp))
            action()
        }
    }
}
