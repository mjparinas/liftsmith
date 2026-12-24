package com.getliftsmith.app.wear;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import androidx.wear.ongoing.OngoingActivity;
import androidx.wear.ongoing.Status;

/**
 * Runs while a workout is on: keeps the app alive with the screen off, reads the watch's heart rate sensor
 * (sent to the phone through WatchHub, at most every 2 s), keeps the rest buzz on time, and shows the workout
 * as an Ongoing Activity (its icon on the watch face), and streams wrist motion while the phone asks for it (Labs,
 * watch rep counting: MotionStream). It stops itself when the phone's workout ends.
 */
public class WorkoutService extends Service implements SensorEventListener, WatchHub.Listener {

    private static final String CHANNEL = "workout";
    private static final int ID = 1;
    private static volatile boolean running = false;
    private SensorManager sensors;
    private MotionStream motion;
    private NotificationCompat.Builder notification;
    private OngoingActivity ongoing;

    static boolean isRunning() {
        return running;
    }

    /** Started by the screen once heart rate is allowed, because a health service needs that permission. */
    static void start(Context context) {
        if (running || !WorkoutActivity.hrAllowed(context)) return;
        ContextCompat.startForegroundService(context, new Intent(context, WorkoutService.class));
    }

    @Override
    public void onCreate() {
        super.onCreate();
        running = true;
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, getString(R.string.channel), NotificationManager.IMPORTANCE_LOW));
        WatchHub.listen(this);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        running = true;
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, WorkoutActivity.class), PendingIntent.FLAG_IMMUTABLE);
        String status = statusLine(WatchHub.state());
        notification = new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_workout)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(status)
            .setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setOngoing(true)
            .setSilent(true)
            .setContentIntent(open);
        ongoing = new OngoingActivity.Builder(this, ID, notification)
            .setStaticIcon(R.drawable.ic_workout)
            .setTouchIntent(open)
            .setStatus(new Status.Builder().addTemplate(status).build())
            .build();
        ongoing.apply(this);
        Notification n = notification.build();
        int type = Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH : 0;
        ServiceCompat.startForeground(this, ID, n, type);
        if (sensors == null) {
            sensors = getSystemService(SensorManager.class);
            Sensor hr = sensors == null ? null : sensors.getDefaultSensor(Sensor.TYPE_HEART_RATE);
            if (hr != null) sensors.registerListener(this, hr, SensorManager.SENSOR_DELAY_NORMAL);
        }
        if (motion == null) motion = new MotionStream(this);
        changed();
        return START_NOT_STICKY;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        // Accuracy below "low" means the watch isn't reading the wrist yet (a reading of 0 or a guess).
        if (event.accuracy < SensorManager.SENSOR_STATUS_ACCURACY_LOW) return;
        int reading = Math.round(event.values[0]);
        if (reading >= 30 && reading <= 240) WatchHub.heartRate(this, reading);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override
    public void changed() {
        WorkoutState s = WatchHub.state();
        if (motion != null) motion.set(s != null && s.streamMotion(System.currentTimeMillis()));
        if (s == null) {
            stopSelf();
            return;
        }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        if (ongoing != null && notification != null) {
            String status = statusLine(s);
            notification.setContentText(status);
            ongoing.update(this, new Status.Builder().addTemplate(status).build());
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.notify(ID, notification.build());
        }
    }

    private String statusLine(WorkoutState s) {
        long now = System.currentTimeMillis();
        if (s == null) return getString(R.string.in_progress);
        String line = s.ongoingStatus(now);
        return line.isEmpty() ? getString(R.string.in_progress) : line;
    }

    @Override
    public void onDestroy() {
        running = false;
        WatchHub.unlisten(this);
        if (sensors != null) sensors.unregisterListener(this);
        if (motion != null) motion.set(false);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    static boolean granted(Context c, String permission) {
        return ContextCompat.checkSelfPermission(c, permission) == PackageManager.PERMISSION_GRANTED;
    }
}
