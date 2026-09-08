#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."
build_dir=$(mktemp -d /tmp/tagtinker-tests.XXXXXX)
trap 'rm -rf "$build_dir"' EXIT
sources=(src/BroadcastProtocol.cpp src/EslFrame.cpp src/ImageCodec.cpp src/InfraredWaveform.cpp src/TargetProtocol.cpp)
for test in protocol reliability; do
  "${CXX:-c++}" -std=c++17 -Wall -Wextra -Werror -g -fsanitize=address,undefined -fno-omit-frame-pointer -Isrc "tests/$test.cpp" "${sources[@]}" -o "$build_dir/$test"
  "$build_dir/$test"
done
node tests/web.cjs
