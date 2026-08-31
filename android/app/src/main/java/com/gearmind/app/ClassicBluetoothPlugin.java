package com.gearmind.app;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Set;
import java.util.UUID;

/** Bluetooth Classic (RFCOMM/SPP) transport used by most ELM327 adapters. */
@CapacitorPlugin(
    name = "ClassicBluetooth",
    permissions = {
        @Permission(strings = { "android.permission.BLUETOOTH_SCAN" }, alias = "scan"),
        @Permission(strings = { "android.permission.BLUETOOTH_CONNECT" }, alias = "connect")
    }
)
public class ClassicBluetoothPlugin extends Plugin {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805f9b34fb");
    private BluetoothAdapter adapter;
    private BluetoothSocket socket;
    private BroadcastReceiver discoveryReceiver;
    private volatile boolean reading;

    // Stashed while we wait on the Android permission dialog, so we can
    // resume the original call once the user answers.
    private PluginCall pendingCall;
    private String pendingAction; // "bonded" | "discover" | "connect"

    @Override
    public void load() {
        adapter = BluetoothAdapter.getDefaultAdapter();
    }

    @PluginMethod
    public void getBondedDevices(PluginCall call) {
        if (!ensureAdapter(call)) return;
        if (!hasConnectPermission()) {
            requestConnectThen(call, "bonded");
            return;
        }
        resolveBondedDevices(call);
    }

    private void resolveBondedDevices(PluginCall call) {
        JSArray devices = new JSArray();
        Set<BluetoothDevice> bonded = adapter.getBondedDevices();
        for (BluetoothDevice device : bonded) devices.put(deviceToJson(device));
        JSObject result = new JSObject();
        result.put("devices", devices);
        call.resolve(result);
    }

    @PluginMethod
    public void startDiscovery(PluginCall call) {
        if (!ensureAdapter(call)) return;
        if (!hasScanPermission() || !hasConnectPermission()) {
            requestScanThen(call, "discover");
            return;
        }
        beginDiscovery(call);
    }

    private void beginDiscovery(PluginCall call) {
        stopDiscoveryInternal();
        discoveryReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context context, Intent intent) {
                if (BluetoothDevice.ACTION_FOUND.equals(intent.getAction())) {
                    BluetoothDevice device = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                    if (device != null) notifyListeners("deviceFound", deviceToJson(device));
                }
                if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(intent.getAction())) notifyListeners("discoveryFinished", new JSObject());
            }
        };
        IntentFilter filter = new IntentFilter(BluetoothDevice.ACTION_FOUND);
        filter.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);
        getContext().registerReceiver(discoveryReceiver, filter);
        try {
            if (!adapter.startDiscovery()) {
                stopDiscoveryInternal();
                call.reject("Could not start Bluetooth discovery. Make sure Bluetooth is on.");
                return;
            }
        } catch (SecurityException e) {
            stopDiscoveryInternal();
            call.reject("Missing Bluetooth permission to scan.");
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void stopDiscovery(PluginCall call) {
        stopDiscoveryInternal();
        call.resolve();
    }

    @PluginMethod
    public void connect(PluginCall call) {
        if (!ensureAdapter(call)) return;
        if (call.getString("deviceId") == null) { call.reject("No Bluetooth device selected."); return; }
        if (!hasConnectPermission()) {
            requestConnectThen(call, "connect");
            return;
        }
        beginConnect(call);
    }

    private void beginConnect(PluginCall call) {
        String deviceId = call.getString("deviceId");
        getBridge().execute(() -> {
            disconnectInternal();
            try {
                BluetoothDevice device = adapter.getRemoteDevice(deviceId);
                adapter.cancelDiscovery();
                BluetoothSocket nextSocket = device.createInsecureRfcommSocketToServiceRecord(SPP_UUID);
                nextSocket.connect();
                socket = nextSocket;
                startReader(nextSocket);
                JSObject result = deviceToJson(device);
                call.resolve(result);
            } catch (Exception error) {
                disconnectInternal();
                call.reject("Could not open the adapter's Bluetooth serial connection: " + error.getMessage());
            }
        });
    }

    // --- Permission plumbing -------------------------------------------------

    private boolean hasScanPermission() {
        return getPermissionState("scan") == PermissionState.GRANTED;
    }

    private boolean hasConnectPermission() {
        return getPermissionState("connect") == PermissionState.GRANTED;
    }

    private void requestScanThen(PluginCall call, String action) {
        pendingCall = call;
        pendingAction = action;
        requestPermissionForAlias("scan", call, "scanPermsCallback");
    }

    private void requestConnectThen(PluginCall call, String action) {
        pendingCall = call;
        pendingAction = action;
        requestPermissionForAlias("connect", call, "connectPermsCallback");
    }

    @PermissionCallback
    private void scanPermsCallback(PluginCall call) {
        if (!hasScanPermission()) {
            call.reject("Bluetooth scan permission was denied.");
            clearPending();
            return;
        }
        // Scan also needs connect (to read device names/bond state), request it next.
        requestPermissionForAlias("connect", call, "connectPermsCallback");
    }

    @PermissionCallback
    private void connectPermsCallback(PluginCall call) {
        if (!hasConnectPermission()) {
            call.reject("Bluetooth connect permission was denied.");
            clearPending();
            return;
        }
        String action = pendingAction;
        clearPending();
        if ("bonded".equals(action)) resolveBondedDevices(call);
        else if ("discover".equals(action)) beginDiscovery(call);
        else if ("connect".equals(action)) beginConnect(call);
    }

    private void clearPending() {
        pendingCall = null;
        pendingAction = null;
    }

    // --------------------------------------------------------------------------

    @PluginMethod
    public void write(PluginCall call) {
        String value = call.getString("value");
        BluetoothSocket activeSocket = socket;
        if (activeSocket == null || value == null) { call.reject("Adapter is not connected."); return; }
        getBridge().execute(() -> {
            try {
                OutputStream output = activeSocket.getOutputStream();
                output.write(value.getBytes(java.nio.charset.StandardCharsets.US_ASCII));
                output.flush();
                call.resolve();
            } catch (IOException error) {
                call.reject("Could not write to the adapter: " + error.getMessage());
            }
        });
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        disconnectInternal();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        stopDiscoveryInternal();
        disconnectInternal();
    }

    private boolean ensureAdapter(PluginCall call) {
        if (adapter == null) { call.reject("Bluetooth is not available on this phone."); return false; }
        if (!adapter.isEnabled()) { call.reject("Bluetooth is turned off."); return false; }
        return true;
    }

    private JSObject deviceToJson(BluetoothDevice device) {
        JSObject json = new JSObject();
        json.put("deviceId", device.getAddress());
        String name;
        try {
            name = device.getName();
        } catch (SecurityException e) {
            name = null;
        }
        json.put("name", name == null ? "Unnamed Bluetooth device" : name);
        json.put("bonded", device.getBondState() == BluetoothDevice.BOND_BONDED);
        return json;
    }

    private void stopDiscoveryInternal() {
        try {
            if (adapter != null && adapter.isDiscovering()) adapter.cancelDiscovery();
        } catch (SecurityException ignored) { }
        if (discoveryReceiver != null) {
            try { getContext().unregisterReceiver(discoveryReceiver); } catch (IllegalArgumentException ignored) { }
            discoveryReceiver = null;
        }
    }

    private synchronized void disconnectInternal() {
        reading = false;
        BluetoothSocket activeSocket = socket;
        socket = null;
        if (activeSocket != null) try { activeSocket.close(); } catch (IOException ignored) { }
    }

    private void startReader(BluetoothSocket activeSocket) {
        reading = true;
        getBridge().execute(() -> {
            try {
                InputStream input = activeSocket.getInputStream();
                byte[] buffer = new byte[1024];
                while (reading && activeSocket == socket) {
                    int count = input.read(buffer);
                    if (count < 0) break;
                    JSObject payload = new JSObject();
                    payload.put("value", new String(buffer, 0, count, java.nio.charset.StandardCharsets.US_ASCII));
                    notifyListeners("data", payload);
                }
            } catch (IOException ignored) {
                // A disconnected socket exits the read loop normally.
            } finally {
                if (activeSocket == socket) {
                    disconnectInternal();
                    notifyListeners("disconnected", new JSObject());
                }
            }
        });
    }
}