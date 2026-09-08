// SPDX-License-Identifier: GPL-3.0-only
#include "BleBridge.hpp"
#include <Arduino.h>
#include <cstring>
#include <esp_system.h>

#define NUS_SERVICE_UUID "6E400001-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_RX_UUID "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_TX_UUID "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"

namespace tagtinker {
namespace {

std::string idOf(const target::Record& record) {
  char id[9]{};
  target::formatPlid(record.wirePlid, id);
  return id;
}

std::string jsonEscape(const std::string& s) {
  std::string out = "\"";
  for (char c : s) {
    if (c == '\"')
      out += "\\\"";
    else if (c == '\\')
      out += "\\\\";
    else if (static_cast<unsigned char>(c) < 32)
      out += ' ';
    else
      out += c;
  }
  return out + "\"";
}

std::string extractJsonString(const std::string& json, const std::string& key) {
  const std::string targetKey = "\"" + key + "\"";
  const auto pos = json.find(targetKey);
  if (pos == std::string::npos)
    return "";

  const auto colon = json.find(':', pos + targetKey.length());
  if (colon == std::string::npos)
    return "";

  auto start = json.find('\"', colon);
  if (start == std::string::npos)
    return "";
  start++;

  std::string result;
  for (std::size_t i = start; i < json.length(); ++i) {
    if (json[i] == '\\' && i + 1 < json.length()) {
      result += json[++i];
    } else if (json[i] == '\"') {
      break;
    } else {
      result += json[i];
    }
  }
  return result;
}

int extractJsonInt(const std::string& json, const std::string& key, int defaultVal = 0) {
  const std::string targetKey = "\"" + key + "\"";
  const auto pos = json.find(targetKey);
  if (pos == std::string::npos)
    return defaultVal;

  const auto colon = json.find(':', pos + targetKey.length());
  if (colon == std::string::npos)
    return defaultVal;

  std::size_t start = colon + 1;
  while (start < json.length() && (json[start] == ' ' || json[start] == '\t')) {
    start++;
  }
  if (start >= json.length())
    return defaultVal;

  char* endPtr = nullptr;
  const long val = std::strtol(json.c_str() + start, &endPtr, 10);
  return (endPtr != json.c_str() + start) ? static_cast<int>(val) : defaultVal;
}

bool base64Decode(const std::string& in, std::vector<std::uint8_t>& out) {
  static const int table[256] = {
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 62,
      -1, -1, -1, 63, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, -1, -1, -1, -1, -1, -1, -1, 0,
      1,  2,  3,  4,  5,  6,  7,  8,  9,  10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
      23, 24, 25, -1, -1, -1, -1, -1, -1, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38,
      39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1};

  std::uint32_t val = 0;
  int valb = -8;
  for (unsigned char c : in) {
    if (c == '=')
      break;
    const int d = table[c];
    if (d == -1)
      return false;
    val = (val << 6) + d;
    valb += 6;
    if (valb >= 0) {
      out.push_back(static_cast<std::uint8_t>((val >> valb) & 0xFF));
      valb -= 8;
    }
  }
  return true;
}

} // namespace

BleBridge::BleBridge(TargetStore& targets, InfraredTransmitter& transmitter)
    : targets_(targets), transmitter_(transmitter) {
  char suffix[7];
  std::snprintf(suffix, sizeof(suffix), "%04X", static_cast<unsigned>(ESP.getEfuseMac() & 0xffff));
  deviceName_ = std::string("TagTinker ADV ") + suffix;
}

BleBridge::~BleBridge() { stop(); }

bool BleBridge::begin() {
  if (active_)
    return true;

  BLEDevice::init(deviceName_);
  server_ = BLEDevice::createServer();
  if (!server_)
    return false;
  server_->setCallbacks(this);

  BLEService* service = server_->createService(NUS_SERVICE_UUID);
  if (!service)
    return false;

  txCharacteristic_ =
      service->createCharacteristic(NUS_TX_UUID, BLECharacteristic::PROPERTY_NOTIFY);
  txCharacteristic_->addDescriptor(new BLE2902());

  rxCharacteristic_ = service->createCharacteristic(
      NUS_RX_UUID, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  rxCharacteristic_->setCallbacks(this);

  service->start();

  BLEAdvertising* advertising = BLEDevice::getAdvertising();
  advertising->addServiceUUID(NUS_SERVICE_UUID);
  advertising->setScanResponse(true);
  advertising->setMinPreferred(0x06);
  advertising->setMinPreferred(0x12);
  BLEDevice::startAdvertising();

  active_ = true;
  return true;
}

void BleBridge::stop() {
  if (!active_)
    return;
  active_ = false;
  deviceConnected_ = false;
  oldDeviceConnected_ = false;
  if (server_) {
    BLEDevice::deinit(false);
    server_ = nullptr;
    txCharacteristic_ = nullptr;
    rxCharacteristic_ = nullptr;
  }
}

void BleBridge::onConnect(BLEServer* /*server*/) { deviceConnected_ = true; }

void BleBridge::onDisconnect(BLEServer* /*server*/) { deviceConnected_ = false; }

void BleBridge::onWrite(BLECharacteristic* characteristic) {
  const std::string value = characteristic->getValue();
  if (value.empty())
    return;

  portENTER_CRITICAL(&rxMux_);
  rxBleQueue_ += value;
  portEXIT_CRITICAL(&rxMux_);
}

void BleBridge::update() {
  if (!active_)
    return;

  std::string incoming;
  portENTER_CRITICAL(&rxMux_);
  if (!rxBleQueue_.empty()) {
    incoming = std::move(rxBleQueue_);
    rxBleQueue_.clear();
  }
  portEXIT_CRITICAL(&rxMux_);

  if (!incoming.empty()) {
    rxBleStream_ += incoming;
    std::size_t newlinePos;
    while ((newlinePos = rxBleStream_.find('\n')) != std::string::npos) {
      std::string line = rxBleStream_.substr(0, newlinePos);
      rxBleStream_.erase(0, newlinePos + 1);
      if (!line.empty() && line.back() == '\r') {
        line.pop_back();
      }
      if (!line.empty()) {
        processLine(line);
      }
    }
  }

  if (!deviceConnected_ && oldDeviceConnected_) {
    delay(200);
    if (server_) {
      server_->startAdvertising();
    }
    oldDeviceConnected_ = deviceConnected_;
  }
  if (deviceConnected_ && !oldDeviceConnected_) {
    oldDeviceConnected_ = deviceConnected_;
    sendState();
  }

  while (Serial.available()) {
    const char c = static_cast<char>(Serial.read());
    if (c == '\n') {
      if (!rxSerialStream_.empty() && rxSerialStream_.back() == '\r') {
        rxSerialStream_.pop_back();
      }
      if (!rxSerialStream_.empty()) {
        processLine(rxSerialStream_);
      }
      rxSerialStream_.clear();
    } else {
      rxSerialStream_ += c;
    }
  }

  const auto status = transmitter_.status();
  const std::uint8_t prog = transmitter_.progress();
  const std::uint32_t now = millis();
  const bool isSending = (status == InfraredTransmitter::Status::sending);
  const bool statusChanged =
      (status != lastReportedStatus_) || (transmitter_.fast() != lastReportedFast_);
  const bool progressEligible =
      isSending && (prog != lastReportedProgress_) &&
      (prog == 0 || prog == 100 ||
       (prog >= lastReportedProgress_ + 2 && now - lastProgressSentAt_ >= 80));

  if (statusChanged || progressEligible) {
    lastReportedStatus_ = status;
    lastReportedFast_ = transmitter_.fast();
    lastReportedProgress_ = prog;
    if (progressEligible) {
      lastProgressSentAt_ = now;
    }
    const char* statusStr = status == InfraredTransmitter::Status::sending     ? "sending"
                            : status == InfraredTransmitter::Status::succeeded ? "sent"
                            : status == InfraredTransmitter::Status::error     ? "error"
                            : status == InfraredTransmitter::Status::cancelled ? "cancelled"
                            : staged_.valid                                    ? "loaded"
                                                                               : "idle";
    char statusJson[96];
    std::snprintf(statusJson, sizeof(statusJson),
                  "{\"status\":\"%s\",\"progress\":%u,\"speed\":\"%s\"}", statusStr, prog,
                  transmitter_.fast() ? "fast" : "reliable");
    sendEvent("status", statusJson);
  }
}

void BleBridge::sendLine(const std::string& line) {
  const std::string fullLine = line + "\n";

  Serial.print(fullLine.c_str());

  // Send over BLE in chunks of <= 20 bytes (safe for default MTU 23)
  if (deviceConnected_ && txCharacteristic_ != nullptr) {
    constexpr std::size_t maxChunk = 20;
    for (std::size_t i = 0; i < fullLine.length(); i += maxChunk) {
      const std::string chunk = fullLine.substr(i, maxChunk);
      txCharacteristic_->setValue(chunk);
      txCharacteristic_->notify();
      delay(4);
    }
  }
}

void BleBridge::sendEvent(const std::string& event, const std::string& payloadJson) {
  std::string msg = "{\"event\":\"" + event + "\"";
  if (!payloadJson.empty()) {
    msg += ",\"data\":" + payloadJson;
  }
  msg += "}";
  sendLine(msg);
}

void BleBridge::sendError(const std::string& message) {
  sendLine("{\"event\":\"error\",\"message\":" + jsonEscape(message) + "}");
}

const target::Record* BleBridge::findTargetById(const std::string& id) {
  for (std::size_t i = 0; i < targets_.size(); ++i) {
    const auto* r = targets_.get(i);
    if (idOf(*r) == id)
      return r;
  }
  return nullptr;
}

void BleBridge::sendState() {
  const auto status = transmitter_.status();
  const char* label = status == InfraredTransmitter::Status::sending     ? "sending"
                      : status == InfraredTransmitter::Status::succeeded ? "sent"
                      : status == InfraredTransmitter::Status::error     ? "error"
                      : status == InfraredTransmitter::Status::cancelled ? "cancelled"
                      : staged_.valid                                    ? "loaded"
                                                                         : "idle";

  std::string json = "{\"device\":" + jsonEscape(deviceName_) + ",\"status\":\"" +
                     std::string(label) + "\"" +
                     ",\"speed\":" + jsonEscape(transmitter_.fast() ? "fast" : "reliable") +
                     ",\"progress\":" + std::to_string(transmitter_.progress()) + ",\"tags\":[";

  for (std::size_t i = 0; i < targets_.size(); ++i) {
    const auto& r = *targets_.get(i);
    if (i > 0)
      json += ",";
    json += "{\"id\":" + jsonEscape(idOf(r)) + ",\"name\":" + jsonEscape(r.name.data()) +
            ",\"barcode\":" + jsonEscape(r.barcode.data()) +
            ",\"model\":" + jsonEscape(target::profileName(r.typeCode)) +
            ",\"width\":" + std::to_string(r.profile.width) +
            ",\"height\":" + std::to_string(r.profile.height) +
            ",\"rotate\":" + (r.profile.rotateClockwise ? "true" : "false") +
            ",\"color\":" + std::to_string(static_cast<unsigned>(r.profile.color)) +
            ",\"graphic\":" + (r.profile.kind == target::Kind::graphic ? "true" : "false") +
            ",\"page\":" + std::to_string(r.profile.imagePage) + "}";
  }
  json += "]}";
  sendEvent("state", json);
}

void BleBridge::processLine(const std::string& line) {
  const std::string cmd = extractJsonString(line, "cmd");
  if (cmd.empty())
    return;

  if (cmd == "getState") {
    sendState();
  } else if (cmd == "setSpeed") {
    const auto speed = extractJsonString(line, "speed");
    if (transmitter_.status() == InfraredTransmitter::Status::sending ||
        (speed != "fast" && speed != "reliable")) {
      sendError("Wait for transmission to finish and choose Fast or Reliable.");
      return;
    }
    transmitter_.setFast(speed == "fast");
    sendEvent("speedChanged", "{\"speed\":" + jsonEscape(speed) + "}");
  } else if (cmd == "saveTag") {
    const std::string barcode = extractJsonString(line, "barcode");
    const std::string name = extractJsonString(line, "name");
    const std::string existingId = extractJsonString(line, "id");

    target::Record record{};
    if (!existingId.empty()) {
      const auto* existing = findTargetById(existingId);
      if (!existing) {
        sendError("Target not found");
        return;
      }
      record = *existing;
    } else {
      auto parsed = target::parseBarcode(barcode.c_str());
      if (!parsed.ok()) {
        sendError(target::parseErrorLabel(parsed.error));
        return;
      }
      record = parsed.record;
      for (std::size_t i = 0; i < targets_.size(); ++i) {
        if (targets_.get(i)->wirePlid == record.wirePlid) {
          record = *targets_.get(i);
        }
      }
      if (record.profile.kind == target::Kind::unknown) {
        const int w = extractJsonInt(line, "width", 296);
        const int h = extractJsonInt(line, "height", 152);
        const int c = extractJsonInt(line, "color", 3);
        record.profile = {target::Kind::graphic,
                          static_cast<target::Color>(c),
                          static_cast<std::uint16_t>(w),
                          static_cast<std::uint16_t>(h),
                          1,
                          true,
                          false};
        record.profileOverridden = true;
      }
    }
    if (!name.empty()) {
      std::snprintf(record.name.data(), record.name.size(), "%s", name.c_str());
    }
    if (targets_.upsert(record) < 0) {
      sendError("Cardputer target slots full (max 9).");
      return;
    }
    sendEvent("tagSaved", "{\"id\":" + jsonEscape(idOf(record)) + "}");
    sendState();
  } else if (cmd == "renameTag") {
    const std::string id = extractJsonString(line, "id");
    const std::string name = extractJsonString(line, "name");
    const auto* r = findTargetById(id);
    if (!r) {
      sendError("Tag not found.");
      return;
    }
    target::Record record = *r;
    std::snprintf(record.name.data(), record.name.size(), "%s", name.c_str());
    (void)targets_.upsert(record);
    sendEvent("tagRenamed", "{\"id\":" + jsonEscape(id) + "}");
    sendState();
  } else if (cmd == "removeTag") {
    const std::string id = extractJsonString(line, "id");
    for (std::size_t i = 0; i < targets_.size(); ++i) {
      if (idOf(*targets_.get(i)) == id) {
        (void)targets_.erase(i);
        sendEvent("tagRemoved", "{\"id\":" + jsonEscape(id) + "}");
        sendState();
        return;
      }
    }
    sendError("Tag not found.");
  } else if (cmd == "blink") {
    const std::string id = extractJsonString(line, "id");
    const auto* r = findTargetById(id);
    if (!r || r->profile.kind != target::Kind::graphic) {
      sendError("Graphic tag not found.");
      return;
    }
    InfraredTransmitter::Plan plan{};
    plan.steps[0] = {target::makeBlinkFrame(r->wirePlid, 10, esl::Encoding::pp4), 200, 1};
    plan.size = 1;
    if (!transmitter_.start(plan)) {
      sendError("Could not start blink transmission.");
      return;
    }
    sendEvent("blinkStarted");
  } else if (cmd == "cancel") {
    transmitter_.cancel();
    sendEvent("cancelled");
  } else if (cmd == "startArt") {
    if (transmitter_.status() == InfraredTransmitter::Status::sending) {
      sendError("Transmission in progress. Cancel or wait.");
      return;
    }
    const std::string id = extractJsonString(line, "id");
    const auto* r = findTargetById(id);
    if (!r || r->profile.kind != target::Kind::graphic) {
      sendError("Select a saved graphic tag first.");
      return;
    }
    pendingRecord_ = *r;
    pendingPage_ = static_cast<unsigned>(extractJsonInt(line, "page", r->profile.imagePage));
    expectedArtworkSize_ = static_cast<std::size_t>(extractJsonInt(line, "len", 0));
    pendingCompression_ = extractJsonInt(line, "comp", -1);

    const std::size_t rawSize = (std::size_t(r->profile.width) * r->profile.height *
                                     (r->profile.color == target::Color::mono ? 1U : 2U) +
                                 7U) /
                                8U;
    if (pendingPage_ > 7 || expectedArtworkSize_ == 0 ||
        (pendingCompression_ != -1 && pendingCompression_ != 0 && pendingCompression_ != 2) ||
        (pendingCompression_ == -1
             ? expectedArtworkSize_ != rawSize || rawSize > 96000U
             : expectedArtworkSize_ > 65520U || expectedArtworkSize_ % 20U != 0)) {
      expectedArtworkSize_ = 0;
      sendError("Invalid artwork size, page, or compression.");
      return;
    }
    artworkBuffer_.clear();
    artworkBuffer_.reserve(expectedArtworkSize_);
    sendEvent("artReady", "{\"len\":" + std::to_string(expectedArtworkSize_) + "}");
  } else if (cmd == "artChunk") {
    const std::string dataB64 = extractJsonString(line, "data");
    std::vector<std::uint8_t> chunk;
    const int offset = extractJsonInt(line, "offset", static_cast<int>(artworkBuffer_.size()));
    if (transmitter_.status() == InfraredTransmitter::Status::sending ||
        expectedArtworkSize_ == 0 || dataB64.empty() || dataB64.size() > 320 || offset < 0 ||
        static_cast<std::size_t>(offset) != artworkBuffer_.size() ||
        !base64Decode(dataB64, chunk) || chunk.empty() ||
        chunk.size() > expectedArtworkSize_ - artworkBuffer_.size()) {
      sendError("Invalid artwork chunk. Restart the upload.");
      return;
    }
    artworkBuffer_.insert(artworkBuffer_.end(), chunk.begin(), chunk.end());
    char ack[64];
    std::snprintf(ack, sizeof(ack), "{\"received\":%u,\"expected\":%u}",
                  static_cast<unsigned>(artworkBuffer_.size()),
                  static_cast<unsigned>(expectedArtworkSize_));
    sendEvent("chunkAck", ack);
  } else if (cmd == "finishArt") {
    if (transmitter_.status() == InfraredTransmitter::Status::sending) {
      sendError("Transmission in progress. Cancel or wait.");
      return;
    }
    if (artworkBuffer_.size() != expectedArtworkSize_ || expectedArtworkSize_ == 0) {
      sendError("Artwork buffer size mismatch.");
      return;
    }
    if (pendingCompression_ >= 0) {
      const std::size_t bits = std::size_t(pendingRecord_.profile.width) *
                               pendingRecord_.profile.height *
                               (pendingRecord_.profile.color == target::Color::mono ? 1U : 2U);
      if (!image::validate(artworkBuffer_, pendingCompression_, bits)) {
        sendError("Invalid pre-encoded artwork size.");
        return;
      }
      staged_.record = pendingRecord_;
      staged_.data = std::move(artworkBuffer_);
      staged_.width = pendingRecord_.profile.width;
      staged_.height = pendingRecord_.profile.height;
      staged_.compression = static_cast<std::uint8_t>(pendingCompression_);
      staged_.page = static_cast<std::uint8_t>(pendingPage_);
      staged_.valid = true;
      artworkBuffer_.clear();
      expectedArtworkSize_ = 0;

      sendEvent("artLoaded", "{\"status\":\"loaded\"}");
      sendEvent("status", "{\"status\":\"loaded\",\"progress\":0}");
    } else {
      const std::size_t bits = std::size_t(pendingRecord_.profile.width) *
                               pendingRecord_.profile.height *
                               (pendingRecord_.profile.color == target::Color::mono ? 1 : 2);
      if (artworkBuffer_.size() != (bits + 7) / 8 ||
          !image::encode(artworkBuffer_, bits, encoded_)) {
        sendError("Artwork encoding failed.");
        return;
      }
      staged_.record = pendingRecord_;
      staged_.data = std::move(encoded_.bytes);
      staged_.width = pendingRecord_.profile.width;
      staged_.height = pendingRecord_.profile.height;
      staged_.compression = encoded_.compression;
      staged_.page = static_cast<std::uint8_t>(pendingPage_);
      staged_.valid = true;
      artworkBuffer_.clear();
      expectedArtworkSize_ = 0;

      sendEvent("artLoaded", "{\"status\":\"loaded\"}");
      sendEvent("status", "{\"status\":\"loaded\",\"progress\":0}");
    }
  } else if (cmd == "transmit" || cmd == "repeat") {
    if (!transmitStaged()) {
      sendError("No artwork staged or transmitter busy.");
    }
  }
}

bool BleBridge::transmitStaged() {
  if (!staged_.valid || staged_.data.empty())
    return false;
  if (transmitter_.status() == InfraredTransmitter::Status::sending)
    return false;

  const InfraredTransmitter::ImageTransfer transfer{
      staged_.record.wirePlid,
      staged_.data.data(),
      staged_.data.size(),
      staged_.width,
      staged_.height,
      staged_.compression,
      staged_.page,
      staged_.record.profile.pp16 ? esl::Encoding::pp16 : esl::Encoding::pp4};
  if (!transmitter_.startImage(transfer)) {
    sendError("IR transmitter failed to start.");
    return false;
  }
  sendEvent("artStarted");
  return true;
}

void BleBridge::clearStaged() {
  if (transmitter_.status() == InfraredTransmitter::Status::sending)
    return;
  staged_ = {};
  sendEvent("status", "{\"status\":\"idle\",\"progress\":0}");
}

} // namespace tagtinker
