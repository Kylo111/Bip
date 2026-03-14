package com.watchbridge

import android.app.Application
import com.watchbridge.data.MessageDatabase
import com.watchbridge.data.MessageRepository

class WatchBridgeApplication : Application() {
    
    val database by lazy { MessageDatabase.getDatabase(this) }
    val repository by lazy { MessageRepository(database.messageDao()) }
}