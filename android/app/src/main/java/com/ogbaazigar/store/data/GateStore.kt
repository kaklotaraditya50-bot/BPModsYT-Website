package com.ogbaazigar.store.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.preferencesDataStore
import java.io.IOException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map

private val Context.downloadGateStore by preferencesDataStore(name = "download_gate")

/**
 * Remembers whether the crew has opted out of the pre-download explanation.
 * Deliberately tiny: one key, read on every download tap.
 */
class GateStore(context: Context) {

    private val appContext = context.applicationContext
    private val skipKey = booleanPreferencesKey("skip_gate")

    val skipGate: Flow<Boolean> = appContext.downloadGateStore.data
        .catch { throwable ->
            if (throwable is IOException) emit(emptyPreferences()) else throw throwable
        }
        .map { preferences -> preferences[skipKey] ?: false }

    suspend fun setSkip(value: Boolean) {
        appContext.downloadGateStore.edit { preferences ->
            preferences[skipKey] = value
        }
    }
}
