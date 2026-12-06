package com.ogbaazigar.store.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.R

/**
 * A deliberately narrow palette: green-black, porcelain, mint, one amber.
 * Everything else is a tint of those four, which is what keeps a dark glass
 * interface from turning into a rainbow.
 */
object Ink {
    val Base = Color(0xFF050B08)
    val BaseLift = Color(0xFF0A1510)
    val Surface = Color(0xFF0D1913)
    val SurfaceLift = Color(0xFF122219)
    val Text = Color(0xFFF3FBF6)
    val TextDim = Color(0xFFA9BDB2)
    val TextFaint = Color(0xFF6E8379)
    val Mint = Color(0xFF43F08D)
    val MintDeep = Color(0xFF12B45A)
    val Amber = Color(0xFFFFC65A)
    val Cyan = Color(0xFF63DFFF)
    val Danger = Color(0xFFFF6B70)

    /** Glass scrims. The strong one is used before API 31 where blur is absent. */
    val GlassSoft = Color(0x40081012)
    val GlassHeavy = Color(0x8C050B08)

    val Hairline = Color(0x14FFFFFF)
    val HairlineStrong = Color(0x2EFFFFFF)
}

private fun geist(wght: Int, weight: FontWeight): Font = Font(
    resId = R.font.geist_variable,
    weight = weight,
    style = FontStyle.Normal,
    variationSettings = FontVariation.Settings(FontVariation.weight(wght)),
)

val Geist = FontFamily(
    geist(300, FontWeight.Light),
    geist(400, FontWeight.Normal),
    geist(500, FontWeight.Medium),
    geist(600, FontWeight.SemiBold),
    geist(700, FontWeight.Bold),
)

object Type {
    val Display = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 38.sp,
        lineHeight = 41.sp,
        letterSpacing = (-1.2).sp,
        color = Ink.Text,
    )
    val Title = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 28.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.7).sp,
        color = Ink.Text,
    )
    val Headline = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 19.sp,
        lineHeight = 24.sp,
        letterSpacing = (-0.35).sp,
        color = Ink.Text,
    )
    val CardTitle = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 20.sp,
        letterSpacing = (-0.2).sp,
        color = Ink.Text,
    )
    val Body = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 23.sp,
        letterSpacing = (-0.05).sp,
        color = Ink.TextDim,
    )
    val BodyStrong = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.Medium,
        fontSize = 15.sp,
        lineHeight = 21.sp,
        letterSpacing = (-0.1).sp,
        color = Ink.Text,
    )
    val Caption = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.Normal,
        fontSize = 12.5.sp,
        lineHeight = 17.sp,
        letterSpacing = 0.sp,
        color = Ink.TextFaint,
    )
    val Label = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        lineHeight = 17.sp,
        letterSpacing = 0.sp,
        color = Ink.TextDim,
    )
    val Micro = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 10.sp,
        lineHeight = 12.sp,
        letterSpacing = 1.4.sp,
        color = Ink.TextFaint,
    )
    val Button = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 18.sp,
        letterSpacing = (-0.1).sp,
        color = Ink.Text,
    )
    val ButtonSmall = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.5.sp,
        lineHeight = 15.sp,
        letterSpacing = 0.sp,
        color = Ink.Text,
    )
    val Numeric = TextStyle(
        fontFamily = Geist,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 18.sp,
        letterSpacing = (-0.1).sp,
        color = Ink.Text,
    )
}
