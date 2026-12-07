package com.getliftsmith.app;

import android.animation.ValueAnimator;
import android.content.res.Resources;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.animation.DecelerateInterpolator;
import android.webkit.WebSettings;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Hands the splash theme's icon and background to Android 12+'s splash screen API, then
        // BridgeActivity switches to AppTheme.NoActionBar (postSplashScreenTheme).
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        splash.setOnExitAnimationListener(MainActivity::exitSplash);
        registerPlugin(WorkoutSessionPlugin.class);
        registerPlugin(CalendarPlugin.class);
        registerPlugin(InstallInfoPlugin.class);
        registerPlugin(SiteLinksPlugin.class);
        registerPlugin(VoiceCoachPlugin.class);
        registerPlugin(AppIconPlugin.class);
        registerPlugin(AccountSignInPlugin.class);
        registerPlugin(HealthWorkoutPlugin.class);
        registerPlugin(GarminPlugin.class);
        registerPlugin(SpeechLogPlugin.class);
        registerPlugin(VolumeKeysPlugin.class);
        registerPlugin(StoreReviewPlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        registerPlugin(NowPlayingPlugin.class);
        registerPlugin(ScreenshotsPlugin.class);
        registerPlugin(ScreenAwakePlugin.class);
        registerPlugin(AppBadgePlugin.class);
        registerPlugin(PrintPlugin.class);
        registerPlugin(RichHapticsPlugin.class);
        registerPlugin(SystemBackPlugin.class);
        registerPlugin(SystemSearchPlugin.class);
        // Edge to edge on every Android version, not only 15+ where it's enforced: the page draws under the
        // status and navigation bars and keeps clear of them with env(safe-area-inset-*) (Capacitor's SystemBars
        // passes the insets through). Transparent bars with light icons to start, as the app opens dark; the
        // page switches the icons with the theme (src/lib/appearance.ts). Replaces @capacitor/status-bar, whose
        // colour calls Play flags as deprecated edge-to-edge APIs (docs/decisions/platform-deltas.md).
        // It must run after super.onCreate: BridgeActivity switches from the splash theme to AppTheme.NoActionBar
        // there, and enable() builds the window's decor. Built under the splash theme (on Android 12+ a platform
        // theme with an action bar), every screen got a "Liftsmith" title bar with a stretched icon.
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT));
        // The app fills the screen and doesn't pinch or double-tap zoom (src/lib/nativeZoom.ts locks the
        // page's viewport too). Text size follows the phone's own setting through TextZoom instead.
        WebSettings web = getBridge().getWebView().getSettings();
        web.setSupportZoom(false);
        web.setBuiltInZoomControls(false);
        web.setDisplayZoomControls(false);
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        // Volume up logs a set while that lab is on during a workout (VolumeKeysPlugin).
        if (VolumeKeysPlugin.handleKey(event)) return true;
        return super.dispatchKeyEvent(event);
    }

    /**
     * The splash leaves with a short fade as it grows a little (delight pass, 2026-12-07), under 250 ms. With animations
     * off (Settings › Accessibility › Remove animations, or a developer animator scale of 0) it goes at once; any other
     * animator scale stretches or shortens it like every other animation on the phone.
     */
    private static void exitSplash(SplashScreenViewProvider provider) {
        View view = provider.getView();
        if (!ValueAnimator.areAnimatorsEnabled()) {
            provider.remove();
            return;
        }
        view.animate()
            .alpha(0f)
            .scaleX(1.06f)
            .scaleY(1.06f)
            .setDuration(220)
            .setInterpolator(new DecelerateInterpolator())
            .withEndAction(provider::remove)
            .start();
    }

    @Override
    public void onStop() {
        super.onStop();
        // An earned app icon picked in Settings switches once the app is in the background.
        AppIconPlugin.applyPending(this);
        // Android 13+: with an earned icon the next splash shows that icon (the launcher's own, LiftsmithSplashEarned)
        // instead of the animated default mark; back on the default icon, the app's own splash theme returns.
        if (Build.VERSION.SDK_INT >= 33) {
            String icon = getSharedPreferences("liftsmith.appIcon", MODE_PRIVATE).getString("current", "default");
            try {
                getSplashScreen().setSplashScreenTheme("default".equals(icon) ? Resources.ID_NULL : R.style.LiftsmithSplashEarned);
            } catch (RuntimeException ignored) {
                // Some launchers' splash services refuse it; the default splash stays.
            }
        }
    }
}
