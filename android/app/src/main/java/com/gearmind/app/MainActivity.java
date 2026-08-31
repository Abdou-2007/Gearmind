package com.gearmind.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(ClassicBluetoothPlugin.class);
        super.onCreate(savedInstanceState);
    }
}