package com.ogbaazigar.store.data

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class StoreUiState(
    val feed: StoreFeed? = null,
    val booting: Boolean = true,
    val refreshing: Boolean = false,
    val error: String? = null,
) {
    val isOffline: Boolean get() = error != null && feed != null
}

class StoreViewModel(app: Application) : AndroidViewModel(app) {

    private val repository = StoreRepository(app)
    private val _state = MutableStateFlow(StoreUiState())
    val state: StateFlow<StoreUiState> = _state.asStateFlow()

    init {
        viewModelScope.launch {
            val saved = repository.readSaved()
            if (saved != null) {
                _state.value = StoreUiState(feed = saved, booting = false)
            }
            refresh(initial = saved == null)
        }
    }

    fun refresh() {
        viewModelScope.launch { refresh(initial = _state.value.feed == null) }
    }

    private suspend fun refresh(initial: Boolean) {
        if (_state.value.refreshing) return
        _state.update { it.copy(refreshing = true, booting = initial && it.feed == null, error = null) }

        repository.fetch(force = true)
            .onSuccess { feed ->
                _state.update {
                    it.copy(
                        feed = feed,
                        booting = false,
                        refreshing = false,
                        error = null,
                    )
                }
            }
            .onFailure { failure ->
                _state.update {
                    it.copy(
                        booting = false,
                        refreshing = false,
                        error = if (it.feed == null) {
                            failure.message ?: "Could not reach the store"
                        } else {
                            "Showing the saved catalogue"
                        },
                    )
                }
            }
    }
}
