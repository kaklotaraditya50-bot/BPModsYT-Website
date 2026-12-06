package com.ogbaazigar.store.ui

import androidx.compose.ui.graphics.Color
import java.text.SimpleDateFormat
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Date
import java.util.Locale
import java.util.concurrent.TimeUnit

fun formatCount(value: Long): String {
    val v = value.coerceAtLeast(0)
    return when {
        v >= 1_000_000_000 -> trim(v / 1_000_000_000.0) + "B"
        v >= 1_000_000 -> trim(v / 1_000_000.0) + "M"
        v >= 1_000 -> trim(v / 1_000.0) + "K"
        else -> v.toString()
    }
}

private fun trim(v: Double): String {
    val s = String.format(Locale.US, "%.1f", v)
    return s.removeSuffix(".0")
}

fun formatBytes(bytes: Long): String = when {
    bytes >= 1024L * 1024 * 1024 -> trim(bytes / (1024.0 * 1024 * 1024)) + " GB"
    bytes >= 1024L * 1024 -> trim(bytes / (1024.0 * 1024)) + " MB"
    bytes >= 1024 -> trim(bytes / 1024.0) + " KB"
    bytes > 0 -> "$bytes B"
    else -> ""
}

fun relativeDate(iso: String?): String {
    if (iso.isNullOrBlank()) return ""
    val millis = parseIso(iso) ?: return iso
    val diff = System.currentTimeMillis() - millis
    if (diff < 0) return "just now"
    val minutes = TimeUnit.MILLISECONDS.toMinutes(diff)
    return when {
        minutes < 2 -> "just now"
        minutes < 60 -> "${minutes}m ago"
        minutes < 60 * 24 -> "${minutes / 60}h ago"
        minutes < 60 * 24 * 30 -> "${minutes / (60 * 24)}d ago"
        else -> formatDate(iso)
    }
}

fun formatDate(iso: String?): String {
    if (iso.isNullOrBlank()) return ""
    val millis = parseIso(iso) ?: return iso
    val formatter = DateTimeFormatter.ofPattern("d MMM yyyy", Locale.US)
    return Instant.ofEpochMilli(millis).atZone(ZoneId.systemDefault()).format(formatter)
}

private fun parseIso(iso: String): Long? = runCatching {
    if (iso.length == 10) {
        Date.from(Instant.parse("${iso}T00:00:00Z")).time
    } else {
        Instant.parse(iso).toEpochMilli()
    }
}.getOrNull()

fun accentOf(hex: String?): Color = runCatching {
    val clean = (hex ?: "").removePrefix("#")
    if (clean.length == 6) {
        Color(("FF" + clean).toLong(16))
    } else {
        Color(0xFF3DF58A)
    }
}.getOrDefault(Color(0xFF3DF58A))

fun plainText(markdown: String?): String = (markdown ?: "")
    .replace(Regex("\\[([^]]+)]\\([^)]*\\)"), "$1")
    .replace("**", "")
    .replace("__", "")
    .replace("`", "")
