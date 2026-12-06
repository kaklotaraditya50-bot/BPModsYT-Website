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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.data.Game
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.data.StoreFeed
import com.ogbaazigar.store.ui.relativeDate
import com.ogbaazigar.store.ui.components.Chip
import com.ogbaazigar.store.ui.components.DockSpace
import com.ogbaazigar.store.ui.components.FrostSurface
import com.ogbaazigar.store.ui.components.HeroCard
import com.ogbaazigar.store.ui.components.ProjectTile
import com.ogbaazigar.store.ui.components.SectionHeader
import com.ogbaazigar.store.ui.components.StoreImage
import com.ogbaazigar.store.ui.components.T
import com.ogbaazigar.store.ui.components.pressable
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type
import com.ogbaazigar.store.ui.formatCount

@Composable
fun HomeScreen(
    feed: StoreFeed,
    refreshNote: String?,
    onRefresh: () -> Unit,
    onOpenProject: (Project) -> Unit,
    onBrowse: () -> Unit,
    onGame: (String) -> Unit,
    onCategory: (String) -> Unit,
    onCrew: () -> Unit,
) {
    val topInset = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val featured = feed.projects.filter { it.featured }.ifEmpty { feed.projects.take(4) }
    val hero = featured.firstOrNull() ?: return
    val picks = featured.drop(1).ifEmpty { feed.projects.drop(1).take(6) }
    val fresh = feed.projects
        .sortedByDescending { it.publishedAt }
        .take(10)
    val crew = feed.channel

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(top = topInset + 8.dp, bottom = DockSpace + 12.dp),
    ) {
        item(key = "header") {
            Row(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f)) {
                    T(
                        (feed.store?.name ?: "OG BAAZIGAR").uppercase(),
                        Type.Micro.copy(letterSpacing = 2.2.sp),
                        Ink.TextFaint,
                    )
                    Spacer(Modifier.height(4.dp))
                    T("Store", Type.Display, Ink.Text)
                }
                Box(
                    Modifier
                        .size(48.dp)
                        .pressable(scaleDown = 0.93f, onClick = onCrew)
                ) {
                    Box(
                        Modifier
                            .matchParentSize()
                            .clip(CircleShape)
                            .background(
                                Brush.linearGradient(
                                    listOf(Ink.Mint.copy(alpha = 0.25f), Ink.SurfaceLift)
                                )
                            )
                            .border(0.9.dp, Color.White.copy(alpha = 0.16f), CircleShape)
                    )
                    StoreImage(
                        url = crew?.avatarUrl.orEmpty(),
                        modifier = Modifier
                            .matchParentSize()
                            .padding(3.dp)
                            .clip(CircleShape),
                        contentScale = ContentScale.Crop,
                        fallback = Ink.Mint.copy(alpha = 0.20f),
                        fallbackLabel = crew?.name ?: "OG",
                    )
                }
            }
        }

        item(key = "live") {
            Row(
                Modifier
                    .padding(start = 20.dp, end = 20.dp, top = 12.dp)
                    .clip(CircleShape)
                    .pressable(scaleDown = 0.96f, onClick = onRefresh),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(6.dp)
                        .background(if (refreshNote == null) Ink.Mint else Ink.Amber, CircleShape)
                )
                Spacer(Modifier.width(7.dp))
                T(
                    refreshNote ?: "Public catalogue · updated ${relativeDate(feed.generatedAt)}",
                    Type.Caption,
                    Ink.TextFaint,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f, fill = false),
                )
                Spacer(Modifier.width(6.dp))
                GlyphIcon(Glyph.Refresh, Ink.TextFaint, size = 12.dp, strokeWidth = 2f)
            }
        }

        item(key = "search") {
            Box(
                Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 16.dp)
                    .height(50.dp)
                    .pressable(scaleDown = 0.98f, onClick = onBrowse)
            ) {
                FrostSurface(
                    modifier = Modifier.matchParentSize(),
                    shape = CircleShape,
                    gloss = 0.10f,
                )
                Row(
                    Modifier
                        .fillMaxSize()
                        .padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GlyphIcon(Glyph.Search, Ink.TextDim, size = 18.dp)
                    Spacer(Modifier.width(10.dp))
                    T(
                        "Search plugins, mods and packs",
                        Type.Label,
                        Ink.TextFaint,
                        maxLines = 1,
                        modifier = Modifier.weight(1f),
                    )
                    Box(
                        Modifier
                            .clip(CircleShape)
                            .background(Ink.Mint.copy(alpha = 0.12f))
                            .padding(horizontal = 8.dp, vertical = 3.dp)
                    ) {
                        T(
                            feed.stats?.projects?.toString() ?: feed.projects.size.toString(),
                            Type.ButtonSmall.copy(fontSize = 10.5.sp),
                            Ink.Mint,
                        )
                    }
                }
            }
        }

        item(key = "hero") {
            Box(Modifier.padding(start = 20.dp, end = 20.dp, top = 22.dp)) {
                HeroCard(project = hero, onOpen = { onOpenProject(hero) })
            }
        }

        if (refreshNote != null) {
            item(key = "offline") {
                Row(
                    Modifier
                        .padding(start = 20.dp, end = 20.dp, top = 14.dp)
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Ink.Amber.copy(alpha = 0.07f))
                        .border(0.8.dp, Ink.Amber.copy(alpha = 0.20f), RoundedCornerShape(16.dp))
                        .pressable(scaleDown = 0.99f, onClick = onRefresh)
                        .padding(horizontal = 13.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GlyphIcon(Glyph.Globe, Ink.Amber, size = 15.dp)
                    Spacer(Modifier.width(9.dp))
                    T(refreshNote, Type.Caption, Ink.TextDim, modifier = Modifier.weight(1f))
                    T("Retry", Type.ButtonSmall, Ink.Amber)
                }
            }
        }

        item(key = "picksHeader") {
            SectionHeader(
                title = "Crew picks",
                modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 30.dp),
                action = "See all",
                onAction = onBrowse,
            )
        }

        item(key = "picksRail") {
            LazyRow(
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 13.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(picks, key = { it.slug }) { project ->
                    ProjectTile(project = project, onOpen = { onOpenProject(project) })
                }
            }
        }

        item(key = "freshHeader") {
            SectionHeader(
                title = "Fresh on the shelf",
                modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 32.dp),
                action = "Browse",
                onAction = onBrowse,
            )
        }

        item(key = "freshRail") {
            LazyRow(
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 13.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(fresh, key = { "fresh-${it.slug}" }) { project ->
                    ProjectTile(
                        project = project,
                        onOpen = { onOpenProject(project) },
                        width = 156.dp,
                    )
                }
            }
        }

        item(key = "gamesHeader") {
            SectionHeader(
                title = "Where it goes",
                modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 32.dp),
            )
        }

        item(key = "games") {
            Row(
                Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 13.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                val tints = listOf(Ink.Mint, Ink.Cyan, Ink.Amber)
                val icons = listOf(Glyph.Box, Glyph.Bolt, Glyph.Grid)
                feed.games.take(3).forEachIndexed { index, game ->
                    GameTile(
                        game = game,
                        count = feed.projects.count { it.game == game.slug },
                        accent = tints[index % tints.size],
                        glyph = icons[index % icons.size],
                        onClick = { onGame(game.slug) },
                        modifier = Modifier.weight(1f),
                    )
                }
            }
        }

        item(key = "categoriesHeader") {
            SectionHeader(
                title = "Skip straight to it",
                modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 32.dp),
                action = "All categories",
                onAction = onBrowse,
            )
        }

        item(key = "categories") {
            LazyRow(
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 13.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(feed.categories, key = { it.slug }) { category ->
                    Chip(
                        label = category.name,
                        selected = false,
                        accent = com.ogbaazigar.store.ui.accentOf(category.color),
                        count = feed.projects.count { it.category == category.slug },
                        onClick = { onCategory(category.slug) },
                    )
                }
            }
        }

        val announcement = feed.store?.announcement.orEmpty()
        if (announcement.isNotBlank()) {
            item(key = "announcement") {
                Row(
                    Modifier
                        .padding(start = 20.dp, end = 20.dp, top = 28.dp)
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .background(Ink.Surface.copy(alpha = 0.76f))
                        .border(0.8.dp, Color.White.copy(alpha = 0.075f), RoundedCornerShape(20.dp))
                        .padding(16.dp),
                    verticalAlignment = Alignment.Top,
                ) {
                    GlyphIcon(Glyph.Sparkle, Ink.Amber, size = 18.dp)
                    Spacer(Modifier.width(11.dp))
                    Column(Modifier.weight(1f)) {
                        T("FROM THE CREW", Type.Micro.copy(letterSpacing = 1.3.sp), Ink.TextFaint)
                        Spacer(Modifier.height(5.dp))
                        T(announcement, Type.Body, Ink.TextDim)
                    }
                }
            }
        }

        item(key = "promise") {
            Column(
                Modifier
                    .padding(start = 20.dp, end = 20.dp, top = 30.dp)
                    .fillMaxWidth()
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
                    T("THE STORE PROMISE", Type.Micro.copy(letterSpacing = 1.4.sp), Ink.Mint)
                }
                Spacer(Modifier.height(9.dp))
                T(
                    "Every file is the official build, linked straight to the source. No redirect pages, no ads, no waiting.",
                    Type.Body,
                    Ink.TextDim,
                )
                Spacer(Modifier.height(12.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    T(
                        "${feed.stats?.projects ?: feed.projects.size} projects",
                        Type.Caption,
                        Ink.TextDim,
                    )
                    Dot()
                    T(
                        "${formatCount(feed.stats?.downloads ?: 0)} downloads",
                        Type.Caption,
                        Ink.TextDim,
                    )
                    Dot()
                    T(
                        "${feed.stats?.authors ?: 0} creators",
                        Type.Caption,
                        Ink.TextDim,
                    )
                }
            }
        }

        item(key = "footer") {
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 34.dp, bottom = 10.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                T("OG BAAZIGAR", Type.Micro.copy(letterSpacing = 2.6.sp), Ink.TextFaint)
                Spacer(Modifier.height(6.dp))
                T(
                    feed.store?.copyright ?: "Made for the crew",
                    Type.Caption,
                    Ink.TextFaint.copy(alpha = 0.8f),
                )
            }
        }
    }
}

@Composable
private fun GameTile(
    game: Game,
    count: Int,
    accent: Color,
    glyph: Glyph,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .clip(RoundedCornerShape(20.dp))
            .background(Ink.Surface.copy(alpha = 0.74f))
            .border(0.8.dp, Color.White.copy(alpha = 0.07f), RoundedCornerShape(20.dp))
            .pressable(scaleDown = 0.97f, onClick = onClick)
            .padding(13.dp)
    ) {
        Box(
            Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(11.dp))
                .background(accent.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center,
        ) {
            GlyphIcon(glyph, accent, size = 17.dp, strokeWidth = 1.8f)
        }
        Spacer(Modifier.height(12.dp))
        T(
            game.short.ifBlank { game.name },
            Type.ButtonSmall.copy(fontSize = 12.5.sp),
            Ink.Text,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
        Spacer(Modifier.height(3.dp))
        T("$count projects", Type.Caption.copy(fontSize = 11.sp), Ink.TextFaint, maxLines = 1)
    }
}

@Composable
private fun Dot() {
    Box(
        Modifier
            .padding(horizontal = 6.dp)
            .size(2.5.dp)
            .background(Ink.TextFaint, CircleShape)
    )
}
