package com.ogbaazigar.store.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type
import kotlin.math.PI
import kotlin.math.sin

/**
 * The wallpaper the glass samples. Three slow colour fields and a barely-there
 * orbit ring: enough contrast for refraction to be visible, dark enough that
 * white text never fights it.
 */
@Composable
fun AuroraBackground(
    modifier: Modifier = Modifier,
    intensity: Float = 1f,
) {
    val transition = rememberInfiniteTransition(label = "aurora")
    val drift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(46000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "drift",
    )
    val breathe by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(13000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "breathe",
    )

    Canvas(modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        val driftY = h * 0.07f * drift
        val driftX = w * 0.025f * drift

        drawRect(Ink.Base)

        // Mint daylight, top left.
        val mintCenter = Offset(w * 0.10f + driftX, -h * 0.06f + driftY)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Ink.Mint.copy(alpha = 0.19f * intensity),
                    Ink.Mint.copy(alpha = 0.05f * intensity),
                    Color.Transparent,
                ),
                center = mintCenter,
                radius = w * 0.95f,
            ),
            radius = w * 0.95f,
            center = mintCenter,
        )

        // Cold blue counterweight, right.
        val blueCenter = Offset(w * 0.96f - driftX, h * 0.36f - driftY * 0.6f)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color(0xFF2C7FA8).copy(alpha = 0.16f * intensity),
                    Color.Transparent,
                ),
                center = blueCenter,
                radius = w * 0.78f,
            ),
            radius = w * 0.78f,
            center = blueCenter,
        )

        // Amber ember, low right — the brand's second colour, used once.
        val amberCenter = Offset(w * 0.82f, h * 1.02f - driftY * 0.5f)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Ink.Amber.copy(alpha = (0.055f + 0.035f * breathe) * intensity),
                    Color.Transparent,
                ),
                center = amberCenter,
                radius = w * 0.62f,
            ),
            radius = w * 0.62f,
            center = amberCenter,
        )

        // Green floor.
        val floorCenter = Offset(w * 0.25f, h * 0.92f)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color(0xFF1B9C61).copy(alpha = 0.10f * intensity),
                    Color.Transparent,
                ),
                center = floorCenter,
                radius = w * 0.72f,
            ),
            radius = w * 0.72f,
            center = floorCenter,
        )

        // Two orbit rings, the brand's quiet geometry.
        val ringCenter = Offset(w * 1.02f, h * 0.16f)
        drawCircle(
            color = Color.White.copy(alpha = 0.045f),
            radius = w * 0.62f,
            center = ringCenter,
            style = Stroke(width = 0.8.dp.toPx()),
        )
        drawCircle(
            color = Ink.Mint.copy(alpha = 0.05f),
            radius = w * 0.52f,
            center = ringCenter,
            style = Stroke(width = 0.8.dp.toPx()),
        )

        // Status bar and dock scrims keep text legible over the glow.
        drawRect(
            brush = Brush.verticalGradient(
                colors = listOf(Ink.Base.copy(alpha = 0.55f), Color.Transparent),
                startY = 0f,
                endY = h * 0.16f,
            )
        )
        drawRect(
            brush = Brush.verticalGradient(
                colors = listOf(Color.Transparent, Ink.Base.copy(alpha = 0.72f)),
                startY = h * 0.72f,
                endY = h,
            )
        )
    }
}

/* -------------------------------------------------------------------------- */
/*  Brand mark                                                                */
/* -------------------------------------------------------------------------- */

@Composable
fun BrandMark(
    modifier: Modifier = Modifier,
    size: androidx.compose.ui.unit.Dp = 84.dp,
    progress: Float? = null,
) {
    Box(modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            val inset = 1.5.dp.toPx()
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Ink.Mint.copy(alpha = 0.14f), Color.Transparent),
                ),
                radius = this.size.minDimension / 2f,
            )
            drawCircle(
                color = Color.White.copy(alpha = 0.14f),
                radius = this.size.minDimension / 2f - inset,
                style = Stroke(0.8.dp.toPx()),
            )
            drawArc(
                color = Ink.Mint.copy(alpha = 0.9f),
                startAngle = -90f + (progress ?: 0f) * 360f,
                sweepAngle = if (progress == null) 108f else 72f,
                useCenter = false,
                topLeft = Offset(inset, inset),
                size = Size(this.size.width - inset * 2, this.size.height - inset * 2),
                style = Stroke(width = 1.6.dp.toPx(), cap = StrokeCap.Round),
            )
            val dotCenter = Offset(
                x = this.size.width / 2f + (this.size.width / 2f - inset) *
                        kotlin.math.cos((-60f) * PI.toFloat() / 180f),
                y = this.size.height / 2f + (this.size.height / 2f - inset) *
                        kotlin.math.sin((-60f) * PI.toFloat() / 180f),
            )
            drawCircle(Ink.Amber, radius = 2.6.dp.toPx(), center = dotCenter)
        }
        Row(
            horizontalArrangement = Arrangement.spacedBy(1.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            T("O", Type.Title, Ink.Text)
            T("G", Type.Title, Ink.Text)
        }
    }
}

/* -------------------------------------------------------------------------- */
/*  Boot / error                                                              */
/* -------------------------------------------------------------------------- */

@Composable
fun BootScreen(modifier: Modifier = Modifier) {
    val transition = rememberInfiniteTransition(label = "boot")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (PI * 2).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(1800, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "phase",
    )

    Column(
        modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        BrandMark(size = 92.dp)
        Spacer(Modifier.height(22.dp))
        T("OG BAAZIGAR", Type.Micro.copy(letterSpacing = 2.4.sp), Ink.TextDim)
        Spacer(Modifier.height(8.dp))
        T("Opening the store", Type.Caption, Ink.TextFaint)
        Spacer(Modifier.height(22.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            repeat(3) { index ->
                val a = (sin(phase + index * 0.9f) + 1f) / 2f
                Box(
                    Modifier
                        .size(5.dp)
                        .background(
                            Ink.Mint.copy(alpha = 0.18f + a * 0.72f),
                            RoundedCornerShape(50)
                        )
                )
            }
        }
    }
}

@Composable
fun ErrorScreen(
    message: String,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(
            Modifier
                .size(76.dp)
                .background(Ink.Danger.copy(alpha = 0.08f), RoundedCornerShape(26.dp))
                .border(0.8.dp, Ink.Danger.copy(alpha = 0.20f), RoundedCornerShape(26.dp)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(Glyph.Globe, Ink.Danger, size = 30.dp, strokeWidth = 1.7f)
        }
        Spacer(Modifier.height(18.dp))
        T("Could not open the store", Type.Headline, Ink.Text)
        Spacer(Modifier.height(6.dp))
        T(
            message,
            Type.Body,
            Ink.TextDim,
            modifier = Modifier.padding(horizontal = 44.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
        )
        Spacer(Modifier.height(20.dp))
        Box(
            Modifier
                .background(Ink.Mint, RoundedCornerShape(50))
                .pressable(onClick = onRetry)
                .padding(horizontal = 22.dp, vertical = 12.dp)
        ) {
            T("Try again", Type.Button, Ink.Base)
        }
    }
}
