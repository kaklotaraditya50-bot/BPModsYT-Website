package com.ogbaazigar.store.ui.icons

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * A small, hand-drawn icon set on a 24 unit grid with rounded joins.
 * Material icons would instantly read as "stock Android"; these follow the
 * softer stroke rhythm of iOS 26 so the app has one visual voice.
 */
enum class Glyph {
    Home, Compass, Updates, Crew, Search, ChevronRight, ChevronDown, Back, Close,
    Download, Share, Globe, Star, Sparkle, Check, Refresh, Play, Grid, ArrowUpRight,
    Bolt, Info, Shield, Heart, Link, Copy, Clock, Tag, Box, Flame,
}

@Composable
fun GlyphIcon(
    glyph: Glyph,
    tint: Color,
    modifier: Modifier = Modifier,
    size: Dp = 22.dp,
    strokeWidth: Float = 1.9f,
) {
    Canvas(modifier.size(size)) {
        val unit = this.size.minDimension / 24f
        withTransform({ scale(unit, unit, Offset.Zero) }) {
            drawGlyph(glyph, tint, strokeWidth)
        }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawGlyph(
    glyph: Glyph,
    tint: Color,
    strokeWidth: Float,
) {
    val stroke = Stroke(width = strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round)
    fun line(x1: Float, y1: Float, x2: Float, y2: Float) =
        drawLine(tint, Offset(x1, y1), Offset(x2, y2), strokeWidth, StrokeCap.Round)

    when (glyph) {
        Glyph.Home -> {
            drawPath(
                path {
                    moveTo(3.6f, 10.4f)
                    lineTo(12f, 3.8f)
                    lineTo(20.4f, 10.4f)
                    moveTo(5.8f, 9.1f)
                    lineTo(5.8f, 18.2f)
                    cubicTo(5.8f, 19.3f, 6.7f, 20.2f, 7.8f, 20.2f)
                    lineTo(16.2f, 20.2f)
                    cubicTo(17.3f, 20.2f, 18.2f, 19.3f, 18.2f, 18.2f)
                    lineTo(18.2f, 9.1f)
                },
                tint, style = stroke
            )
        }

        Glyph.Compass -> {
            drawCircle(tint, 8.6f, Offset(12f, 12f), style = stroke)
            drawPath(
                path {
                    moveTo(14.9f, 9.1f)
                    lineTo(13.2f, 13.2f)
                    lineTo(9.1f, 14.9f)
                    lineTo(10.8f, 10.8f)
                    close()
                },
                tint, style = stroke
            )
        }

        Glyph.Updates -> {
            drawCircle(tint, 8.6f, Offset(12f, 12f), style = stroke)
            line(12f, 7.4f, 12f, 16.1f)
            drawPath(
                path {
                    moveTo(8.4f, 12.7f)
                    lineTo(12f, 16.3f)
                    lineTo(15.6f, 12.7f)
                },
                tint, style = stroke
            )
        }

        Glyph.Crew -> {
            drawCircle(tint, 3.1f, Offset(9.2f, 8.7f), style = stroke)
            drawPath(
                path {
                    moveTo(3.6f, 19.6f)
                    cubicTo(4f, 15.7f, 6.2f, 14f, 9.2f, 14f)
                    cubicTo(12.2f, 14f, 14.4f, 15.7f, 14.8f, 19.6f)
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(16.2f, 6.4f)
                    cubicTo(18.2f, 6.6f, 19.4f, 8f, 19.4f, 9.8f)
                    cubicTo(19.4f, 11.3f, 18.6f, 12.4f, 17.4f, 12.9f)
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(17.4f, 14.4f)
                    cubicTo(19.6f, 14.9f, 20.5f, 16.5f, 20.6f, 19.1f)
                },
                tint, style = stroke
            )
        }

        Glyph.Search -> {
            drawCircle(tint, 6.6f, Offset(10.7f, 10.7f), style = stroke)
            line(15.6f, 15.6f, 20f, 20f)
        }

        Glyph.ChevronRight -> {
            drawPath(
                path {
                    moveTo(9.4f, 5.4f)
                    lineTo(16f, 12f)
                    lineTo(9.4f, 18.6f)
                },
                tint, style = stroke
            )
        }

        Glyph.ChevronDown -> {
            drawPath(
                path {
                    moveTo(5.4f, 9.4f)
                    lineTo(12f, 16f)
                    lineTo(18.6f, 9.4f)
                },
                tint, style = stroke
            )
        }

        Glyph.Back -> {
            line(20f, 12f, 4.8f, 12f)
            drawPath(
                path {
                    moveTo(10.2f, 5.6f)
                    lineTo(4f, 12f)
                    lineTo(10.2f, 18.4f)
                },
                tint, style = stroke
            )
        }

        Glyph.Close -> {
            line(6.6f, 6.6f, 17.4f, 17.4f)
            line(17.4f, 6.6f, 6.6f, 17.4f)
        }

        Glyph.Download -> {
            line(12f, 4f, 12f, 15.2f)
            drawPath(
                path {
                    moveTo(7.7f, 11f)
                    lineTo(12f, 15.3f)
                    lineTo(16.3f, 11f)
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(4.8f, 16.6f)
                    lineTo(4.8f, 18.4f)
                    cubicTo(4.8f, 19.4f, 5.6f, 20.2f, 6.6f, 20.2f)
                    lineTo(17.4f, 20.2f)
                    cubicTo(18.4f, 20.2f, 19.2f, 19.4f, 19.2f, 18.4f)
                    lineTo(19.2f, 16.6f)
                },
                tint, style = stroke
            )
        }

        Glyph.Share -> {
            drawPath(
                path {
                    moveTo(8.4f, 10.6f)
                    lineTo(5.6f, 10.6f)
                    cubicTo(4.7f, 10.6f, 4f, 11.3f, 4f, 12.2f)
                    lineTo(4f, 18.6f)
                    cubicTo(4f, 19.5f, 4.7f, 20.2f, 5.6f, 20.2f)
                    lineTo(18.4f, 20.2f)
                    cubicTo(19.3f, 20.2f, 20f, 19.5f, 20f, 18.6f)
                    lineTo(20f, 12.2f)
                    cubicTo(20f, 11.3f, 19.3f, 10.6f, 18.4f, 10.6f)
                    lineTo(15.6f, 10.6f)
                },
                tint, style = stroke
            )
            line(12f, 15.2f, 12f, 3.8f)
            drawPath(
                path {
                    moveTo(8.7f, 7f)
                    lineTo(12f, 3.7f)
                    lineTo(15.3f, 7f)
                },
                tint, style = stroke
            )
        }

        Glyph.Globe -> {
            drawCircle(tint, 8.6f, Offset(12f, 12f), style = stroke)
            drawOval(
                tint,
                topLeft = Offset(8.2f, 3.4f),
                size = Size(7.6f, 17.2f),
                style = stroke
            )
            line(3.4f, 12f, 20.6f, 12f)
        }

        Glyph.Star -> {
            val star = path {
                moveTo(12f, 3.2f)
                lineTo(14.7f, 8.9f)
                lineTo(21f, 9.8f)
                lineTo(16.4f, 14.2f)
                lineTo(17.5f, 20.5f)
                lineTo(12f, 17.5f)
                lineTo(6.5f, 20.5f)
                lineTo(7.6f, 14.2f)
                lineTo(3f, 9.8f)
                lineTo(9.3f, 8.9f)
                close()
            }
            drawPath(star, tint)
        }

        Glyph.Sparkle -> {
            drawPath(
                path {
                    moveTo(12f, 2.8f)
                    cubicTo(12.4f, 7.6f, 14.9f, 10.1f, 19.7f, 10.5f)
                    cubicTo(14.9f, 10.9f, 12.4f, 13.4f, 12f, 18.2f)
                    cubicTo(11.6f, 13.4f, 9.1f, 10.9f, 4.3f, 10.5f)
                    cubicTo(9.1f, 10.1f, 11.6f, 7.6f, 12f, 2.8f)
                    close()
                },
                tint
            )
            drawPath(
                path {
                    moveTo(18.6f, 15.8f)
                    cubicTo(18.8f, 18f, 19.9f, 19.1f, 22f, 19.3f)
                    cubicTo(19.9f, 19.5f, 18.8f, 20.6f, 18.6f, 22.8f)
                    cubicTo(18.4f, 20.6f, 17.3f, 19.5f, 15.2f, 19.3f)
                    cubicTo(17.3f, 19.1f, 18.4f, 18f, 18.6f, 15.8f)
                    close()
                },
                tint
            )
        }

        Glyph.Check -> {
            drawPath(
                path {
                    moveTo(4.8f, 12.6f)
                    lineTo(9.4f, 17.2f)
                    lineTo(19.2f, 6.6f)
                },
                tint, style = stroke
            )
        }

        Glyph.Refresh -> {
            drawArc(
                tint,
                startAngle = -60f,
                sweepAngle = 280f,
                useCenter = false,
                topLeft = Offset(3.6f, 3.6f),
                size = Size(16.8f, 16.8f),
                style = stroke
            )
            drawPath(
                path {
                    moveTo(19.6f, 3.8f)
                    lineTo(19.6f, 8.6f)
                    lineTo(14.9f, 8.6f)
                    moveTo(19.3f, 8.4f)
                    lineTo(17.2f, 6.5f)
                },
                tint, style = stroke
            )
        }

        Glyph.Play -> {
            drawPath(
                path {
                    moveTo(8.2f, 5.4f)
                    lineTo(19f, 12f)
                    lineTo(8.2f, 18.6f)
                    close()
                },
                tint
            )
        }

        Glyph.Grid -> {
            drawPath(
                path {
                    moveTo(5f, 3f)
                    lineTo(9f, 3f)
                    cubicTo(10.1f, 3f, 11f, 3.9f, 11f, 5f)
                    lineTo(11f, 9f)
                    cubicTo(11f, 10.1f, 10.1f, 11f, 9f, 11f)
                    lineTo(5f, 11f)
                    cubicTo(3.9f, 11f, 3f, 10.1f, 3f, 9f)
                    lineTo(3f, 5f)
                    cubicTo(3f, 3.9f, 3.9f, 3f, 5f, 3f)
                    close()
                    moveTo(15f, 3f)
                    lineTo(19f, 3f)
                    cubicTo(20.1f, 3f, 21f, 3.9f, 21f, 5f)
                    lineTo(21f, 9f)
                    cubicTo(21f, 10.1f, 20.1f, 11f, 19f, 11f)
                    lineTo(15f, 11f)
                    cubicTo(13.9f, 11f, 13f, 10.1f, 13f, 9f)
                    lineTo(13f, 5f)
                    cubicTo(13f, 3.9f, 13.9f, 3f, 15f, 3f)
                    close()
                    moveTo(5f, 13f)
                    lineTo(9f, 13f)
                    cubicTo(10.1f, 13f, 11f, 13.9f, 11f, 15f)
                    lineTo(11f, 19f)
                    cubicTo(11f, 20.1f, 10.1f, 21f, 9f, 21f)
                    lineTo(5f, 21f)
                    cubicTo(3.9f, 21f, 3f, 20.1f, 3f, 19f)
                    lineTo(3f, 15f)
                    cubicTo(3f, 13.9f, 3.9f, 13f, 5f, 13f)
                    close()
                    moveTo(15f, 13f)
                    lineTo(19f, 13f)
                    cubicTo(20.1f, 13f, 21f, 13.9f, 21f, 15f)
                    lineTo(21f, 19f)
                    cubicTo(21f, 20.1f, 20.1f, 21f, 19f, 21f)
                    lineTo(15f, 21f)
                    cubicTo(13.9f, 21f, 13f, 20.1f, 13f, 19f)
                    lineTo(13f, 15f)
                    cubicTo(13f, 13.9f, 13.9f, 13f, 15f, 13f)
                    close()
                },
                tint, style = stroke
            )
        }

        Glyph.ArrowUpRight -> {
            line(6.6f, 17.4f, 17.2f, 6.8f)
            drawPath(
                path {
                    moveTo(8.6f, 6.6f)
                    lineTo(17.4f, 6.6f)
                    lineTo(17.4f, 15.4f)
                },
                tint, style = stroke
            )
        }

        Glyph.Bolt -> {
            drawPath(
                path {
                    moveTo(13.4f, 2.8f)
                    lineTo(5.4f, 13.6f)
                    lineTo(11.1f, 13.6f)
                    lineTo(10.6f, 21.2f)
                    lineTo(18.6f, 10.4f)
                    lineTo(12.9f, 10.4f)
                    close()
                },
                tint
            )
        }

        Glyph.Info -> {
            drawCircle(tint, 8.6f, Offset(12f, 12f), style = stroke)
            line(12f, 11f, 12f, 16.6f)
            drawCircle(tint, 1.05f, Offset(12f, 7.8f))
        }

        Glyph.Shield -> {
            drawPath(
                path {
                    moveTo(12f, 3f)
                    lineTo(19.4f, 6f)
                    lineTo(19.4f, 11.2f)
                    cubicTo(19.4f, 16f, 16.5f, 19.3f, 12f, 21f)
                    cubicTo(7.5f, 19.3f, 4.6f, 16f, 4.6f, 11.2f)
                    lineTo(4.6f, 6f)
                    close()
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(8.9f, 11.8f)
                    lineTo(11.1f, 14f)
                    lineTo(15.4f, 9.4f)
                },
                tint, style = stroke
            )
        }

        Glyph.Heart -> {
            drawPath(
                path {
                    moveTo(12f, 20.2f)
                    cubicTo(10.5f, 19f, 4f, 14.1f, 4f, 9.1f)
                    cubicTo(4f, 6.3f, 6.1f, 4.2f, 8.6f, 4.2f)
                    cubicTo(10.1f, 4.2f, 11.4f, 5f, 12f, 6.2f)
                    cubicTo(12.6f, 5f, 13.9f, 4.2f, 15.4f, 4.2f)
                    cubicTo(17.9f, 4.2f, 20f, 6.3f, 20f, 9.1f)
                    cubicTo(20f, 14.1f, 13.5f, 19f, 12f, 20.2f)
                    close()
                },
                tint
            )
        }

        Glyph.Link -> {
            drawPath(
                path {
                    moveTo(10.1f, 13.9f)
                    cubicTo(9f, 12.8f, 9f, 11.2f, 10.1f, 10.1f)
                    lineTo(13.6f, 6.6f)
                    cubicTo(14.7f, 5.5f, 16.4f, 5.5f, 17.4f, 6.6f)
                    cubicTo(18.5f, 7.7f, 18.5f, 9.3f, 17.4f, 10.4f)
                    lineTo(15.6f, 12.2f)
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(13.9f, 10.1f)
                    cubicTo(15f, 11.2f, 15f, 12.8f, 13.9f, 13.9f)
                    lineTo(10.4f, 17.4f)
                    cubicTo(9.3f, 18.5f, 7.6f, 18.5f, 6.6f, 17.4f)
                    cubicTo(5.5f, 16.4f, 5.5f, 14.7f, 6.6f, 13.6f)
                    lineTo(8.4f, 11.8f)
                },
                tint, style = stroke
            )
        }

        Glyph.Copy -> {
            drawPath(
                path {
                    moveTo(9f, 9f)
                    lineTo(18.4f, 9f)
                    cubicTo(19.5f, 9f, 20.4f, 9.9f, 20.4f, 11f)
                    lineTo(20.4f, 18.4f)
                    cubicTo(20.4f, 19.5f, 19.5f, 20.4f, 18.4f, 20.4f)
                    lineTo(11f, 20.4f)
                    cubicTo(9.9f, 20.4f, 9f, 19.5f, 9f, 18.4f)
                    close()
                },
                tint, style = stroke
            )
            drawPath(
                path {
                    moveTo(15f, 6.2f)
                    lineTo(15f, 5.6f)
                    cubicTo(15f, 4.5f, 14.1f, 3.6f, 13f, 3.6f)
                    lineTo(5.6f, 3.6f)
                    cubicTo(4.5f, 3.6f, 3.6f, 4.5f, 3.6f, 5.6f)
                    lineTo(3.6f, 13f)
                    cubicTo(3.6f, 14.1f, 4.5f, 15f, 5.6f, 15f)
                    lineTo(6.2f, 15f)
                },
                tint, style = stroke
            )
        }

        Glyph.Clock -> {
            drawCircle(tint, 8.6f, Offset(12f, 12f), style = stroke)
            drawPath(
                path {
                    moveTo(12f, 7.2f)
                    lineTo(12f, 12.2f)
                    lineTo(15.6f, 14.2f)
                },
                tint, style = stroke
            )
        }

        Glyph.Tag -> {
            drawPath(
                path {
                    moveTo(3.8f, 11.6f)
                    lineTo(3.8f, 5.4f)
                    cubicTo(3.8f, 4.5f, 4.5f, 3.8f, 5.4f, 3.8f)
                    lineTo(11.6f, 3.8f)
                    cubicTo(12.2f, 3.8f, 12.8f, 4.1f, 13.2f, 4.5f)
                    lineTo(20.2f, 11.6f)
                    cubicTo(20.9f, 12.3f, 20.9f, 13.4f, 20.2f, 14.1f)
                    lineTo(14.1f, 20.2f)
                    cubicTo(13.4f, 20.9f, 12.3f, 20.9f, 11.6f, 20.2f)
                    lineTo(4.5f, 13.2f)
                    cubicTo(4.1f, 12.8f, 3.8f, 12.2f, 3.8f, 11.6f)
                    close()
                },
                tint, style = stroke
            )
            drawCircle(tint, 1.15f, Offset(8.2f, 8.2f))
        }

        Glyph.Box -> {
            drawPath(
                path {
                    moveTo(4f, 7.6f)
                    lineTo(12f, 3.6f)
                    lineTo(20f, 7.6f)
                    lineTo(20f, 16.4f)
                    lineTo(12f, 20.4f)
                    lineTo(4f, 16.4f)
                    close()
                    moveTo(4f, 7.6f)
                    lineTo(12f, 11.6f)
                    lineTo(20f, 7.6f)
                    moveTo(12f, 11.6f)
                    lineTo(12f, 20.4f)
                },
                tint, style = stroke
            )
        }

        Glyph.Flame -> {
            drawPath(
                path {
                    moveTo(12f, 2.8f)
                    cubicTo(13f, 6.2f, 16.4f, 8.2f, 17.8f, 11.2f)
                    cubicTo(19.5f, 14.9f, 17.8f, 19.6f, 12f, 21f)
                    cubicTo(6.2f, 19.6f, 4.5f, 14.9f, 6.2f, 11.2f)
                    cubicTo(7.2f, 8.8f, 9.4f, 7.7f, 9.8f, 5.4f)
                    cubicTo(10.7f, 6.4f, 11.4f, 7.8f, 11.4f, 9.2f)
                    cubicTo(12.4f, 8.2f, 12.6f, 6.2f, 12f, 2.8f)
                    close()
                },
                tint, style = stroke
            )
        }
    }
}

private fun path(block: Path.() -> Unit): Path = Path().apply(block)
