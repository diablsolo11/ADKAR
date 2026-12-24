package com.mihrab.adhkar;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

public class InAppUpdater {

    private static final String VERSION_JSON_URL = BuildConfig.UPDATE_MANIFEST_URL;
    private static final String APK_MIME_TYPE =
        "application/vnd.android.package-archive";
    private static final String UPDATE_FILE_NAME = "mihrab_update.apk";
    private static final String TEMP_FILE_NAME = "mihrab_update_tmp.apk";
    private static final int CONNECT_TIMEOUT_MS = 8000;
    private static final int READ_TIMEOUT_MS = 20000;
    private static final int MAX_REDIRECTS = 8;

    private final AppCompatActivity activity;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final ActivityResultLauncher<Intent> installPermissionLauncher;

    private File pendingApkFile;
    private boolean hasCheckedThisSession = false;

    public InAppUpdater(@NonNull AppCompatActivity activity) {
        this.activity = activity;
        this.installPermissionLauncher = activity.registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (pendingApkFile != null && pendingApkFile.exists()) {
                    if (canInstallPackages()) {
                        launchApkInstaller(pendingApkFile);
                    } else {
                        showToast("يرجى تفعيل صلاحية تثبيت التطبيقات لإكمال التحديث.");
                    }
                }
            }
        );
    }

    public void checkForUpdatesInBackground() {
        if (hasCheckedThisSession) return;
        hasCheckedThisSession = true;
        if (VERSION_JSON_URL == null || VERSION_JSON_URL.trim().isEmpty()) return;

        cleanupOldCacheFiles();

        executor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                conn = openConnectionWithRedirects(VERSION_JSON_URL);
                int status = conn.getResponseCode();
                if (status < 200 || status >= 300) return;

                String body = readStreamAsUtf8(conn.getInputStream());
                JSONObject json = new JSONObject(body);

                int latestVersionCode = json.optInt("latest_version_code", 0);
                String latestVersionName = json.optString("latest_version_name", "").trim();
                String changelog = json.optString("changelog", "").trim();
                String downloadUrl = json.optString("download_url", "").trim();

                if (latestVersionCode <= BuildConfig.VERSION_CODE) return;
                if (downloadUrl.isEmpty() || !downloadUrl.startsWith("https://")) return;

                final String displayVersion = latestVersionName.isEmpty()
                    ? String.valueOf(latestVersionCode)
                    : latestVersionName;
                final String displayChangelog = changelog.isEmpty()
                    ? "تحسينات عامة في الأداء والاستقرار."
                    : changelog;

                mainHandler.post(() -> {
                    if (!isActivityAlive()) return;
                    showUpdateAvailableDialog(displayVersion, displayChangelog, downloadUrl);
                });
            } catch (Exception ignored) {
                // App works offline; silently ignore update check errors
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private void showUpdateAvailableDialog(
        String versionName,
        String changelog,
        String downloadUrl
    ) {
        String message = "الإصدار الجديد: " + versionName + "\n\nما الجديد:\n" + changelog;

        AlertDialog dialog = new AlertDialog.Builder(activity)
            .setTitle("يتوفر تحديث جديد لتطبيق مِحراب الأذكار")
            .setMessage(message)
            .setCancelable(true)
            .setPositiveButton("تحديث الآن", (d, which) -> startApkDownload(downloadUrl))
            .setNegativeButton("لاحقاً", null)
            .create();

        dialog.setOnShowListener(dlg -> applyRtl(dialog));
        dialog.show();
    }

    private void startApkDownload(String downloadUrl) {
        if (!isActivityAlive()) return;

        int pad = dp(20);
        LinearLayout container = new LinearLayout(activity);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setPadding(pad, dp(16), pad, dp(8));
        container.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        TextView statusText = new TextView(activity);
        statusText.setText("جاري تحضير التحميل... 0%");
        statusText.setTextSize(14f);
        statusText.setGravity(Gravity.START);

        ProgressBar progressBar = new ProgressBar(
            activity,
            null,
            android.R.attr.progressBarStyleHorizontal
        );
        progressBar.setMax(100);
        progressBar.setProgress(0);
        progressBar.setIndeterminate(false);
        progressBar.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#0F5C4A")));

        LinearLayout.LayoutParams pbParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        pbParams.topMargin = dp(14);
        progressBar.setLayoutParams(pbParams);

        container.addView(statusText);
        container.addView(progressBar);

        AtomicBoolean cancelled = new AtomicBoolean(false);

        AlertDialog progressDialog = new AlertDialog.Builder(activity)
            .setTitle("تحميل التحديث")
            .setView(container)
            .setCancelable(false)
            .setNegativeButton("إلغاء", (d, w) -> cancelled.set(true))
            .create();

        progressDialog.setOnShowListener(dlg -> applyRtl(progressDialog));
        progressDialog.show();

        executor.execute(() -> {
            HttpURLConnection conn = null;
            File tempFile = new File(activity.getCacheDir(), TEMP_FILE_NAME);
            File targetFile = new File(activity.getCacheDir(), UPDATE_FILE_NAME);

            try {
                if (tempFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tempFile.delete();
                }

                conn = openConnectionWithRedirects(downloadUrl);
                int status = conn.getResponseCode();
                if (status < 200 || status >= 300) {
                    throw new IllegalStateException("HTTP " + status);
                }

                long totalBytes = parseContentLength(conn);
                if (totalBytes <= 0) {
                    mainHandler.post(() -> {
                        if (isActivityAlive() && progressDialog.isShowing()) {
                            progressBar.setIndeterminate(true);
                            statusText.setText("جاري تحميل التحديث...");
                        }
                    });
                }

                try (
                    InputStream in = new BufferedInputStream(conn.getInputStream());
                    FileOutputStream out = new FileOutputStream(tempFile)
                ) {
                    byte[] buffer = new byte[16 * 1024];
                    long downloaded = 0;
                    int read;
                    int lastPercent = -1;
                    long lastUiUpdateMs = 0;

                    while ((read = in.read(buffer)) != -1) {
                        if (cancelled.get()) {
                            //noinspection ResultOfMethodCallIgnored
                            tempFile.delete();
                            return;
                        }
                        out.write(buffer, 0, read);
                        downloaded += read;

                        if (totalBytes > 0) {
                            int percent = (int) Math.min(100, (downloaded * 100L) / totalBytes);
                            if (percent != lastPercent) {
                                lastPercent = percent;
                                final int p = percent;
                                mainHandler.post(() -> {
                                    if (isActivityAlive() && progressDialog.isShowing()) {
                                        progressBar.setIndeterminate(false);
                                        progressBar.setProgress(p);
                                        statusText.setText(
                                            String.format(Locale.US, "جاري تحميل التحديث... %d%%", p)
                                        );
                                    }
                                });
                            }
                        } else {
                            long now = System.currentTimeMillis();
                            if (now - lastUiUpdateMs > 300) {
                                lastUiUpdateMs = now;
                                double mb = downloaded / (1024.0 * 1024.0);
                                mainHandler.post(() -> {
                                    if (isActivityAlive() && progressDialog.isShowing()) {
                                        statusText.setText(
                                            String.format(Locale.US, "تم تحميل %.1f ميجابايت...", mb)
                                        );
                                    }
                                });
                            }
                        }
                    }
                    out.flush();
                }

                if (cancelled.get()) {
                    //noinspection ResultOfMethodCallIgnored
                    tempFile.delete();
                    return;
                }

                if (targetFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    targetFile.delete();
                }
                if (!tempFile.renameTo(targetFile)) {
                    throw new IllegalStateException("Failed to finalize update file");
                }

                mainHandler.post(() -> {
                    if (progressDialog.isShowing()) {
                        progressDialog.dismiss();
                    }
                    if (isActivityAlive()) {
                        proceedToInstall(targetFile);
                    }
                });
            } catch (Exception e) {
                if (tempFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tempFile.delete();
                }
                mainHandler.post(() -> {
                    if (progressDialog.isShowing()) {
                        progressDialog.dismiss();
                    }
                    if (!cancelled.get() && isActivityAlive()) {
                        showToast("تعذّر تحميل التحديث، يرجى المحاولة لاحقاً.");
                    }
                });
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private void proceedToInstall(@NonNull File apkFile) {
        if (!apkFile.exists()) {
            showToast("ملف التحديث غير موجود.");
            return;
        }

        if (!canInstallPackages()) {
            pendingApkFile = apkFile;
            showInstallPermissionDialog();
            return;
        }

        launchApkInstaller(apkFile);
    }

    private boolean canInstallPackages() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return true;
        }
        return activity.getPackageManager().canRequestPackageInstalls();
    }

    private void showInstallPermissionDialog() {
        if (!isActivityAlive()) return;

        AlertDialog dialog = new AlertDialog.Builder(activity)
            .setTitle("صلاحية تثبيت التحديث")
            .setMessage(
                "لإتمام تثبيت الإصدار الجديد داخل التطبيق، يرجى تفعيل خيار \"السماح من هذا المصدر\" في الإعدادات ثم العودة."
            )
            .setCancelable(true)
            .setPositiveButton("فتح الإعدادات", (d, which) -> openUnknownSourcesSettings())
            .setNegativeButton("إلغاء", null)
            .create();

        dialog.setOnShowListener(dlg -> applyRtl(dialog));
        dialog.show();
    }

    private void openUnknownSourcesSettings() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try {
            Intent intent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + activity.getPackageName())
            );
            installPermissionLauncher.launch(intent);
        } catch (Exception e) {
            showToast("تعذّر فتح إعدادات التثبيت.");
        }
    }

    private void launchApkInstaller(@NonNull File apkFile) {
        try {
            Uri apkUri = FileProvider.getUriForFile(
                activity,
                activity.getPackageName() + ".fileprovider",
                apkFile
            );

            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, APK_MIME_TYPE);
            installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            activity.startActivity(installIntent);
        } catch (Exception e) {
            showToast("تعذّر فتح شاشة تثبيت التحديث.");
        }
    }

    private HttpURLConnection openConnectionWithRedirects(String initialUrl) throws Exception {
        String currentUrl = initialUrl;
        for (int i = 0; i < MAX_REDIRECTS; i++) {
            URL url = new URL(currentUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("Accept-Encoding", "identity");
            conn.setRequestProperty("User-Agent", "MihrabAdhkar-Android/" + BuildConfig.VERSION_NAME);
            conn.connect();

            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.isEmpty()) {
                    throw new IllegalStateException("Empty redirect location");
                }
                currentUrl = new URL(url, location).toString();
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Too many redirects");
    }

    private long parseContentLength(HttpURLConnection conn) {
        String header = conn.getHeaderField("Content-Length");
        if (header != null && !header.trim().isEmpty()) {
            try {
                return Long.parseLong(header.trim());
            } catch (NumberFormatException ignored) {
                // Fall back to getContentLength()
            }
        }
        return conn.getContentLength();
    }

    private String readStreamAsUtf8(InputStream input) throws Exception {
        try (
            BufferedInputStream in = new BufferedInputStream(input);
            ByteArrayOutputStream out = new ByteArrayOutputStream()
        ) {
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
            return out.toString(StandardCharsets.UTF_8.name());
        }
    }

    private void cleanupOldCacheFiles() {
        executor.execute(() -> {
            File tmp = new File(activity.getCacheDir(), TEMP_FILE_NAME);
            File apk = new File(activity.getCacheDir(), UPDATE_FILE_NAME);
            if (tmp.exists()) {
                //noinspection ResultOfMethodCallIgnored
                tmp.delete();
            }
            if (apk.exists()) {
                //noinspection ResultOfMethodCallIgnored
                apk.delete();
            }
        });
    }

    private void applyRtl(AlertDialog dialog) {
        if (dialog.getWindow() != null) {
            dialog.getWindow().getDecorView().setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        }
    }

    private boolean isActivityAlive() {
        return !activity.isFinishing() && !activity.isDestroyed();
    }

    private void showToast(String message) {
        if (isActivityAlive()) {
            Toast.makeText(activity, message, Toast.LENGTH_LONG).show();
        }
    }

    private int dp(int value) {
        return Math.round(value * activity.getResources().getDisplayMetrics().density);
    }

    public void shutdown() {
        executor.shutdownNow();
    }
}
