// SPDX-License-Identifier: GPL-3.0-only

#include <Arduino.h>

#include "App.hpp"

namespace {
tagtinker::App app;
}

void setup() { app.begin(); }

void loop() {
  app.update();
  delay(8);
}
