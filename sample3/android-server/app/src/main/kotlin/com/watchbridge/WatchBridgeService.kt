package com.watchbridge

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.watchbridge.data.MessageDatabase
import com.watchbridge.data.MessageEntity
import com.watchbridge.data.MessageRepository
import com.watchbridge.ui.MessagesActivity
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.gson.gson
import io.ktor.server.application.call
import io.ktor.server.application.install
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.cors.routing.CORS
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.post
import io.ktor.server.routing.routing
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class WatchBridgeService : Service() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private lateinit var repository: MessageRepository
    private var server: io.ktor.server.engine.ApplicationEngine? = null

    companion object {
        const val CHANNEL_ID = "watch_bridge_channel"
        const val NOTIFICATION_ID = 1
        const val NEW_MESSAGE_CHANNEL_ID = "new_message_channel"
        const val SERVER_PORT = 8080
    }

    override fun onCreate() {
        super.onCreate()
        val database = MessageDatabase.getDatabase(this)
        repository = MessageRepository(database.messageDao())
        createNotificationChannels()
        startServer()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = createForegroundNotification()
        startForeground(NOTIFICATION_ID, notification)
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onDestroy() {
        super.onDestroy()
        server?.stop(1000, 2000)
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Watch Bridge Service",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Background service for watch bridge"
            }

            val newMessageChannel = NotificationChannel(
                NEW_MESSAGE_CHANNEL_ID,
                "New Messages",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifications for new messages from watch"
            }

            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
            notificationManager.createNotificationChannel(newMessageChannel)
        }
    }

    private fun createForegroundNotification(): Notification {
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MessagesActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Watch Bridge")
            .setContentText("Listening for watch messages on port $SERVER_PORT")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
    }

    private fun startServer() {
        server = embeddedServer(Netty, port = SERVER_PORT) {
            install(ContentNegotiation) {
                gson()
            }
            install(CORS) {
                anyHost()
            }

            routing {
                post("/api/messages") {
                    try {
                        val payload = call.receive<Map<String, Any?>>()
                        
                        val message = MessageEntity(
                            message = payload["message"] as? String ?: "",
                            hasPrefix = payload["hasPrefix"] as? Boolean ?: false,
                            prefixId = payload["prefixId"] as? String,
                            timestamp = (payload["timestamp"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                            deviceId = payload["deviceId"] as? String ?: "unknown"
                        )

                        serviceScope.launch {
                            repository.insert(message)
                            showNewMessageNotification(message)
                        }

                        call.respond(HttpStatusCode.OK, mapOf("status" to "ok"))
                    } catch (e: Exception) {
                        call.respond(HttpStatusCode.BadRequest, mapOf("error" to e.message))
                    }
                }
            }
        }.start()
    }

    private fun showNewMessageNotification(message: MessageEntity) {
        val intent = Intent(this, MessagesActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        
        val pendingIntent = PendingIntent.getActivity(
            this,
            message.id.toInt(),
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notification = NotificationCompat.Builder(this, NEW_MESSAGE_CHANNEL_ID)
            .setContentTitle("New Message from Watch")
            .setContentText(message.message.take(50) + if (message.message.length > 50) "..." else "")
            .setSmallIcon(android.R.drawable.ic_dialog_email)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.notify(message.id.toInt() + 1000, notification)
    }
}