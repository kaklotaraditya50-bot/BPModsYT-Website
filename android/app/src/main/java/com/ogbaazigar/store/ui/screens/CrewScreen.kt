package com.ogbaazigar.store.ui.screens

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
import com.ogbaazigar.store.data.ChannelInfo
import com.ogbaazigar.store.data.Credit
import com.ogbaazigar.store.data.StoreFeed
import com.ogbaazigar.store.ui.components.DockSpace
import com.ogbaazigar.store.ui.components.Hairline
import com.ogbaazigar.store.ui.components.ScreenHeader
import com.ogbaazigar.store.ui.components.SectionHeader
import com.ogbaazigar.store.ui.components.StoreImage
import com.ogbaazigar.store.ui.components.T
import com.ogbaazigar.store.ui.components.pressable
import com.ogbaazigar.store.ui.formatCount
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

@Composable
fun CrewScreen(
    feed: StoreFeed,
    onOpenUrl: (String) -> Unit,
) {
    val topInset = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val channel = feed.channel
    val store = feed.store
    val credits = store?.credits.orEmpty()
    val stats = feed.stats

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
                kicker = "Behind the store",
                title = "The crew",
                modifier = Modifier.fillMaxWidth(),
            )
        }

        item(key = "channel") {
            ChannelCard(
                channel = channel,
                tagline = store?.tagline.orEmpty(),
                onYouTube = {
                    val url = when {
                        !channel?.url.isNullOrBlank() -> channel.url
                        !store?.youtube.isNullOrBlank() -> store.youtube
                        else -> ""
                    }
                    if (url.isNotBlank()) onOpenUrl(url)
                },
                modifier = Modifier.padding(top = 20.dp),
            )
        }

        item(key = "stats") {
            Row(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                StatCell(
                    value = formatCount(stats?.downloads ?: 0),
                    label = "downloads",
                    modifier = Modifier.weight(1f),
                )
                StatCell(
                    value = (stats?.projects ?: feed.projects.size).toString(),
                    label = "projects",
                    modifier = Modifier.weight(1f),
                )
                StatCell(
                    value = (stats?.authors ?: 0).toString(),
                    label = "creators",
                    modifier = Modifier.weight(1f),
                )
            }
        }

        item(key = "creditsHeader") {
            SectionHeader(
                title = "Who makes this",
                modifier = Modifier.padding(top = 32.dp),
            )
        }

        item(key = "creditsIntro") {
            T(
                "Small crew, long-running shelf. These are the people whose work keeps the store stocked.",
                Type.Caption,
                Ink.TextFaint,
                modifier = Modifier.padding(top = 5.dp),
            )
        }

        item(key = "credits") {
            if (credits.isEmpty()) {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(top = 13.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .background(Ink.Surface.copy(alpha = 0.78f))
                        .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(22.dp))
                        .padding(16.dp)
                ) {
                    T("The crew publishes through the channel.", Type.Body, Ink.TextDim)
                    Spacer(Modifier.height(10.dp))
                    LinkRow(
                        glyph = Glyph.Globe,
                        label = channel?.handle?.ifBlank { "Open the channel" }
                            ?: "Open the channel",
                        accent = Ink.Mint,
                        onClick = {
                            val url = channel?.url.orEmpty().ifBlank { store?.youtube.orEmpty() }
                            if (url.isNotBlank()) onOpenUrl(url)
                        },
                    )
                }
            } else {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(top = 13.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .background(Ink.Surface.copy(alpha = 0.78f))
                        .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(22.dp))
                        .padding(vertical = 6.dp)
                ) {
                    credits.forEachIndexed { index, credit ->
                        CreditRow(
                            credit = credit,
                            accent = creditAccents[index % creditAccents.size],
                            onClick = {
                                if (credit.url.isNotBlank()) onOpenUrl(credit.url)
                            },
                        )
                        if (index != credits.lastIndex) {
                            Hairline(Modifier.padding(start = 68.dp, end = 14.dp))
                        }
                    }
                }
            }
        }

        item(key = "promise") {
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 30.dp)
                    .clip(RoundedCornerShape(24.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(
                                Ink.Mint.copy(alpha = 0.075f),
                                Ink.Surface.copy(alpha = 0.70f),
                            )
                        )
                    )
                    .border(0.8.dp, Ink.Mint.copy(alpha = 0.13f), RoundedCornerShape(24.dp))
                    .padding(18.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GlyphIcon(Glyph.Shield, Ink.Mint, size = 18.dp)
                    Spacer(Modifier.width(9.dp))
                    T("THE CREW PROMISE", Type.Micro.copy(letterSpacing = 1.4.sp), Ink.Mint)
                }
                Spacer(Modifier.height(11.dp))
                T(
                    "No bait links. No locked downloads. If it is on the shelf, it points at the build the creator actually published — and the catalogue is public, so nothing is held back for any one person.",
                    Type.Body,
                    Ink.TextDim,
                )
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GlyphIcon(Glyph.Link, Ink.TextFaint, size = 13.dp)
                    Spacer(Modifier.width(6.dp))
                    T(
                        "Catalogue source is public on GitHub",
                        Type.Caption,
                        Ink.TextFaint,
                    )
                }
            }
        }

        item(key = "made") {
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 30.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                T("OG BAAZIGAR", Type.Micro.copy(letterSpacing = 2.6.sp), Ink.TextFaint)
                Spacer(Modifier.height(6.dp))
                T(
                    store?.copyright?.ifBlank { "Made for the crew" } ?: "Made for the crew",
                    Type.Caption,
                    Ink.TextFaint.copy(alpha = 0.85f),
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(4.dp))
                T(
                    store?.footerText.orEmpty(),
                    Type.Caption.copy(fontSize = 11.sp),
                    Ink.TextFaint.copy(alpha = 0.7f),
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}

private val creditAccents = listOf(Ink.Mint, Ink.Cyan, Ink.Amber, Color(0xFFB18CFF), Ink.Danger)

@Composable
private fun ChannelCard(
    channel: ChannelInfo?,
    tagline: String,
    onYouTube: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(26.dp))
            .background(
                Brush.linearGradient(
                    listOf(Ink.Mint.copy(alpha = 0.13f), Ink.Surface.copy(alpha = 0.85f), Ink.BaseLift)
                )
            )
            .border(0.8.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(26.dp))
            .padding(18.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier
                    .size(74.dp)
                    .clip(CircleShape)
                    .background(Ink.Mint.copy(alpha = 0.15f))
                    .border(1.2.dp, Color.White.copy(alpha = 0.20f), CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                StoreImage(
                    url = channel?.avatarUrl.orEmpty(),
                    modifier = Modifier
                        .matchParentSize()
                        .padding(3.dp)
                        .clip(CircleShape),
                    contentScale = ContentScale.Crop,
                    fallback = Ink.Mint.copy(alpha = 0.20f),
                    fallbackLabel = channel?.name ?: "OG",
                )
            }
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                T(
                    channel?.name?.ifBlank { "OG BAAZIGAR" } ?: "OG BAAZIGAR",
                    Type.Headline,
                    Ink.Text,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(3.dp))
                T(
                    channel?.handle?.ifBlank { "The crew behind the shelf" }
                        ?: "The crew behind the shelf",
                    Type.Caption,
                    Ink.Mint.copy(alpha = 0.9f),
                    maxLines = 1,
                )
                Spacer(Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier
                            .size(5.dp)
                            .background(Ink.Mint, CircleShape)
                    )
                    Spacer(Modifier.width(5.dp))
                    T("Publishing since day one", Type.Caption.copy(fontSize = 11.sp), Ink.TextFaint)
                }
            }
        }

        val description = channel?.description.orEmpty().ifBlank { tagline }
        if (description.isNotBlank()) {
            Spacer(Modifier.height(15.dp))
            T(description, Type.Body.copy(fontSize = 14.sp, lineHeight = 21.sp), Ink.TextDim)
        }

        Spacer(Modifier.height(16.dp))
        Row(
            Modifier
                .clip(CircleShape)
                .background(Ink.Mint)
                .pressable(scaleDown = 0.96f, onClick = onYouTube)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlyphIcon(Glyph.Play, Ink.Base, size = 13.dp)
            Spacer(Modifier.width(7.dp))
            T("Watch the channel", Type.ButtonSmall, Ink.Base, maxLines = 1)
        }
    }
}

@Composable
private fun StatCell(
    value: String,
    label: String,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .clip(RoundedCornerShape(18.dp))
            .background(Ink.Surface.copy(alpha = 0.72f))
            .border(0.8.dp, Color.White.copy(alpha = 0.07f), RoundedCornerShape(18.dp))
            .padding(vertical = 13.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        T(value, Type.Numeric.copy(fontSize = 18.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold), Ink.Text)
        Spacer(Modifier.height(2.dp))
        T(label, Type.Caption.copy(fontSize = 10.5.sp), Ink.TextFaint, maxLines = 1)
    }
}

@Composable
private fun CreditRow(
    credit: Credit,
    accent: Color,
    onClick: () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .pressable(
                enabled = credit.url.isNotBlank(),
                scaleDown = 0.985f,
                onClick = onClick,
            )
            .padding(horizontal = 14.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(42.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(
                    Brush.linearGradient(
                        listOf(accent.copy(alpha = 0.24f), Ink.SurfaceLift)
                    )
                )
                .border(0.7.dp, Color.White.copy(alpha = 0.10f), RoundedCornerShape(14.dp)),
            contentAlignment = Alignment.Center,
        ) {
            T(
                credit.name.trim().take(1).uppercase().ifBlank { "•" },
                Type.Headline.copy(fontSize = 17.sp),
                accent,
            )
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            T(
                credit.name.ifBlank { "Crew member" },
                Type.BodyStrong,
                Ink.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(2.dp))
            T(
                credit.role.ifBlank { "Crew" },
                Type.Caption,
                Ink.TextFaint,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        if (credit.url.isNotBlank()) {
            GlyphIcon(Glyph.ArrowUpRight, Ink.TextFaint, size = 15.dp)
        }
    }
}

@Composable
private fun LinkRow(
    glyph: Glyph,
    label: String,
    accent: Color,
    onClick: () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(accent.copy(alpha = 0.08f))
            .pressable(scaleDown = 0.98f, onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        GlyphIcon(glyph, accent, size = 16.dp)
        Spacer(Modifier.width(9.dp))
        T(label, Type.ButtonSmall, Ink.Text, modifier = Modifier.weight(1f))
        GlyphIcon(Glyph.ArrowUpRight, Ink.TextFaint, size = 14.dp)
    }
}
