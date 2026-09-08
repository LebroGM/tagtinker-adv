# TagTinker ADV — Web Controller

High-performance, zero-telemetry Web Bluetooth and Web Serial management dashboard for **TagTinker ADV** on the M5Stack Cardputer.

Live deployment: [https://i12bp8.github.io/tagtinker-adv/](https://i12bp8.github.io/tagtinker-adv/)

## Features

- **Wireless & Wired Transport**
  - **Web Bluetooth (BLE)**: Connects via Nordic UART Service (NUS `6E400001-...`) directly from Chrome/Edge/Bluefy while keeping standard Wi-Fi/cellular connection active.
  - **Web Serial**: Direct USB serial connection (115200 baud).
  - **HTTP Bridge**: Local AP fallback mode (`192.168.4.1`).

- **ESL Barcode Scanner & Hardware Profiling**
  - Instant camera decoding using native `BarcodeDetector` API with fast `ZXing-JS` fallback.
  - Automatic hardware profiling and PLID calculation for Pricer SmartTAG HD / DotMatrix / Segment displays.
  - Device tag management with NVS sync and in-place renaming.

- **Dynamic Artwork Generator & Floyd-Steinberg Dithering**
  - Real-time 1-bit / 3-color error-diffusion dithering for monochrome, BWR (Red), and BWY (Yellow) electronic shelf labels.
  - Interactive canvas preview matching exact tag aspect ratio.
  - Direct chunked over-the-air transmission to Cardputer with IR broadcast trigger.

- **Live Plugins**
  - **GitHub Developer Stats**: Fetches profile metadata, star counts, and renders avatar + developer metrics to tag screen.
  - **Crypto Ticker**: Real-time Bitcoin / Ethereum / Solana prices with 24h delta indicators.
  - **Clock & Status Board**: High-contrast digital time and notice display.

## Browser Support

| Browser | Web Bluetooth | Web Serial | Camera Scanner |
| :--- | :---: | :---: | :---: |
| Google Chrome (Desktop / Android) | Yes | Yes | Yes |
| Microsoft Edge | Yes | Yes | Yes |
| Brave | Yes* | Yes | Yes |
| Bluefy (iOS) | Yes | N/A | Yes |

*\*Requires `chrome://flags/#enable-web-bluetooth` on some Brave installations.*

## Local Development

Serve the repository with any static HTTP server:

```bash
python3 -m http.server 8080
```

Navigate to `http://localhost:8080`. Web Bluetooth and Camera access require HTTPS or a `localhost` origin.

## License

GPL-3.0-only
