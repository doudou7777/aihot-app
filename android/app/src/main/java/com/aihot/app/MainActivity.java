package com.aihot.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final String CUSTOM_UA =
        "Mozilla/5.0 (Linux; Android 14; Xiaomi 14) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

    @Override
    public void onStart() {
        super.onStart();
        // 设置 WebView 的 User-Agent，让所有请求都带正常浏览器 UA
        // 服务器 nginx 会根据 UA 拒绝不带浏览器标识的请求
        WebView webView = getBridge().getWebView();
        String baseUA = webView.getSettings().getUserAgentString();
        if (!baseUA.contains("Xiaomi")) {
            webView.getSettings().setUserAgentString(CUSTOM_UA);
        }
    }
}
