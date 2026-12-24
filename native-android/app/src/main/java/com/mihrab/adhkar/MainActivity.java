package com.mihrab.adhkar;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private InAppUpdater inAppUpdater;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        inAppUpdater = new InAppUpdater(this);
        inAppUpdater.checkForUpdatesInBackground();
    }

    @Override
    public void onDestroy() {
        if (inAppUpdater != null) {
            inAppUpdater.shutdown();
        }
        super.onDestroy();
    }
}
