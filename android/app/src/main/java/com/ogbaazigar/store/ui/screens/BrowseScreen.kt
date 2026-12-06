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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ogbaazigar.store.data.Project
import com.ogbaazigar.store.data.StoreFeed
import com.ogbaazigar.store.ui.accentOf
import com.ogbaazigar.store.ui.components.Chip
import com.ogbaazigar.store.ui.components.DockSpace
import com.ogbaazigar.store.ui.components.EmptyPanel
import com.ogbaazigar.store.ui.components.FrostSurface
import com.ogbaazigar.store.ui.components.ProjectGridCard
import com.ogbaazigar.store.ui.components.ScreenHeader
import com.ogbaazigar.store.ui.components.T
import com.ogbaazigar.store.ui.components.pressable
import com.ogbaazigar.store.ui.icons.Glyph
import com.ogbaazigar.store.ui.icons.GlyphIcon
import com.ogbaazigar.store.ui.theme.Ink
import com.ogbaazigar.store.ui.theme.Type

enum class SortMode(val label: String) {
    Popular("Popular"),
    Newest("Newest"),
    Name("A–Z"),
}

@Composable
fun BrowseScreen(
    feed: StoreFeed,
    query: String,
    onQueryChange: (String) -> Unit,
    category: String?,
    onCategory: (String?) -> Unit,
    game: String?,
    onGame: (String?) -> Unit,
    sort: SortMode,
    onSort: (SortMode) -> Unit,
    onOpenProject: (Project) -> Unit,
) {
    val topInset = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val keyboard = LocalSoftwareKeyboardController.current

    val results = feed.projects
        .asSequence()
        .filter { project ->
            val q = query.trim().lowercase()
            q.isEmpty() || listOf(
                project.name,
                project.summary,
                project.description,
                project.authorName,
                project.author,
                project.categoryName,
                project.gameName,
                project.tags.joinToString(" "),
            ).any { it.lowercase().contains(q) }
        }
        .filter { category == null || it.category == category }
        .filter { game == null || it.game == game }
        .let { sequence ->
            when (sort) {
                SortMode.Popular -> sequence.sortedByDescending { it.downloads }
                SortMode.Newest -> sequence.sortedByDescending { it.publishedAt }
                SortMode.Name -> sequence.sortedBy { it.name.lowercase() }
            }
        }
        .toList()

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            start = 20.dp,
            end = 20.dp,
            top = topInset + 8.dp,
            bottom = DockSpace + 14.dp,
        ),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(span = { GridItemSpan(maxLineSpan) }, key = "header") {
            ScreenHeader(
                kicker = "The whole shelf",
                title = "Browse",
                modifier = Modifier.fillMaxWidth(),
            )
        }

        item(span = { GridItemSpan(maxLineSpan) }, key = "search") {
            SearchField(
                value = query,
                onValueChange = onQueryChange,
                modifier = Modifier.padding(top = 16.dp),
                onSearch = { keyboard?.hide() },
            )
        }

        item(span = { GridItemSpan(maxLineSpan) }, key = "games") {
            LazyRow(
                modifier = Modifier.padding(top = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                item(key = "all-games") {
                    Chip(
                        label = "Everything",
                        selected = game == null,
                        onClick = { onGame(null) },
                    )
                }
                items(feed.games, key = { "game-${it.slug}" }) { entry ->
                    Chip(
                        label = entry.short.ifBlank { entry.name },
                        selected = game == entry.slug,
                        onClick = { onGame(if (game == entry.slug) null else entry.slug) },
                    )
                }
            }
        }

        item(span = { GridItemSpan(maxLineSpan) }, key = "categories") {
            LazyRow(
                modifier = Modifier.padding(top = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                item(key = "all-cats") {
                    Chip(
                        label = "All categories",
                        selected = category == null,
                        onClick = { onCategory(null) },
                    )
                }
                items(feed.categories, key = { "cat-${it.slug}" }) { entry ->
                    Chip(
                        label = entry.name,
                        selected = category == entry.slug,
                        accent = accentOf(entry.color),
                        onClick = {
                            onCategory(if (category == entry.slug) null else entry.slug)
                        },
                    )
                }
            }
        }

        item(span = { GridItemSpan(maxLineSpan) }, key = "count") {
            Row(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 14.dp, bottom = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                T(
                    buildString {
                        append(results.size)
                        append(if (results.size == 1) " result" else " results")
                        if (category != null || game != null || query.isNotBlank()) append(" · filtered")
                    },
                    Type.Caption,
                    Ink.TextFaint,
                    modifier = Modifier.weight(1f),
                    maxLines = 1,
                )
                if (category != null || game != null || query.isNotBlank()) {
                    Row(
                        Modifier
                            .clip(CircleShape)
                            .pressable(scaleDown = 0.95f) {
                                onQueryChange("")
                                onCategory(null)
                                onGame(null)
                            }
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        GlyphIcon(Glyph.Close, Ink.TextFaint, size = 11.dp, strokeWidth = 2.2f)
                        Spacer(Modifier.width(4.dp))
                        T("Clear", Type.ButtonSmall.copy(fontSize = 10.5.sp), Ink.TextDim)
                    }
                    Spacer(Modifier.width(8.dp))
                }
                SortControl(sort = sort, onSort = onSort)
            }
        }

        if (results.isEmpty()) {
            item(span = { GridItemSpan(maxLineSpan) }, key = "empty") {
                Box(Modifier.fillMaxWidth().height(400.dp)) {
                    EmptyPanel(
                        title = "That shelf is empty",
                        body = "No project matches this combination. Try clearing the search or picking another category.",
                        glyph = Glyph.Search,
                    )
                }
            }
        } else {
            items(results, key = { it.slug }) { project ->
                ProjectGridCard(project = project, onOpen = { onOpenProject(project) })
            }
        }
    }
}

@Composable
private fun SearchField(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    onSearch: () -> Unit,
) {
    Box(
        modifier
            .fillMaxWidth()
            .height(50.dp)
    ) {
        FrostSurface(
            modifier = Modifier.matchParentSize(),
            shape = CircleShape,
            gloss = 0.10f,
        )
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            singleLine = true,
            textStyle = Type.Label.copy(color = Ink.Text),
            cursorBrush = SolidColor(Ink.Mint),
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            keyboardActions = KeyboardActions(onSearch = { onSearch() }),
            decorationBox = { inner ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GlyphIcon(Glyph.Search, Ink.TextDim, size = 18.dp)
                    Spacer(Modifier.width(10.dp))
                    Box(Modifier.weight(1f)) {
                        if (value.isBlank()) {
                            T(
                                "Search by name, creator, tag…",
                                Type.Label,
                                Ink.TextFaint,
                                maxLines = 1,
                            )
                        }
                        inner()
                    }
                    if (value.isNotBlank()) {
                        Box(
                            Modifier
                                .size(26.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.07f))
                                .pressable(scaleDown = 0.9f) { onValueChange("") },
                            contentAlignment = Alignment.Center,
                        ) {
                            GlyphIcon(Glyph.Close, Ink.TextDim, size = 12.dp, strokeWidth = 2.2f)
                        }
                    }
                }
            },
        )
    }
}

@Composable
private fun SortControl(
    sort: SortMode,
    onSort: (SortMode) -> Unit,
) {
    Row(
        Modifier
            .clip(RoundedCornerShape(50))
            .background(Color.White.copy(alpha = 0.05f))
            .border(0.7.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(50))
            .padding(2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        SortMode.entries.forEach { mode ->
            val selected = mode == sort
            Box(
                Modifier
                    .clip(RoundedCornerShape(50))
                    .then(
                        if (selected) {
                            Modifier.background(Color.White.copy(alpha = 0.10f))
                        } else {
                            Modifier
                        }
                    )
                    .pressable(scaleDown = 0.94f) { onSort(mode) }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                T(
                    mode.label,
                    Type.ButtonSmall.copy(fontSize = 10.5.sp),
                    if (selected) Ink.Text else Ink.TextFaint,
                    maxLines = 1,
                )
            }
        }
    }
}
