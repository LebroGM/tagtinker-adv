// SPDX-License-Identifier: GPL-3.0-only

#include "TargetStore.hpp"

#include <cstring>

namespace tagtinker {
namespace {

constexpr std::uint32_t storeMagic = 0x54544156U; // TTAV
constexpr std::uint8_t storeVersion = 1;

struct StoredTarget {
  char barcode[18];
  std::uint8_t wirePlid[4];
  std::uint16_t typeCode;
  std::uint16_t width;
  std::uint16_t height;
  std::uint8_t kind;
  std::uint8_t color;
  std::uint8_t imagePage;
  std::uint8_t flags;
};

struct StoredTargets {
  std::uint32_t magic;
  std::uint8_t version;
  std::uint8_t count;
  std::uint8_t reserved[2];
  StoredTarget targets[TargetStore::capacity];
};

StoredTarget pack(const target::Record& record) {
  StoredTarget stored{};
  std::memcpy(stored.barcode, record.barcode.data(), record.barcode.size());
  std::memcpy(stored.wirePlid, record.wirePlid.data(), record.wirePlid.size());
  stored.typeCode = record.typeCode;
  stored.width = record.profile.width;
  stored.height = record.profile.height;
  stored.kind = static_cast<std::uint8_t>(record.profile.kind);
  stored.color = static_cast<std::uint8_t>(record.profile.color);
  stored.imagePage = record.profile.imagePage;
  stored.flags = static_cast<std::uint8_t>(
      (record.fromBarcode ? 1U : 0U) | (record.profile.pp16 ? 2U : 0U) |
      (record.profile.rotateClockwise ? 4U : 0U) | (record.profileOverridden ? 8U : 0U) |
      16U); // Bit 4 marks an explicit modulation choice.
  return stored;
}

bool unpack(const StoredTarget& stored, target::Record& record) {
  if (stored.kind > static_cast<std::uint8_t>(target::Kind::segment) ||
      stored.color > static_cast<std::uint8_t>(target::Color::fourColor) ||
      (stored.flags & 1U) == 0U ||
      (stored.wirePlid[0] == 0U && stored.wirePlid[1] == 0U && stored.wirePlid[2] == 0U &&
       stored.wirePlid[3] == 0U)) {
    return false;
  }
  record = {};
  std::memcpy(record.barcode.data(), stored.barcode, record.barcode.size());
  record.barcode.back() = '\0';
  std::memcpy(record.wirePlid.data(), stored.wirePlid, record.wirePlid.size());
  record.typeCode = stored.typeCode;
  record.profile.width = stored.width;
  record.profile.height = stored.height;
  record.profile.kind = static_cast<target::Kind>(stored.kind);
  record.profile.color = static_cast<target::Color>(stored.color);
  record.profile.imagePage = stored.imagePage;
  record.fromBarcode = (stored.flags & 1U) != 0U;
  record.profileOverridden = (stored.flags & 8U) != 0U;
  record.profile.rotateClockwise = (stored.flags & 4U) != 0U;
  target::Profile detected{};
  if (!record.profileOverridden && target::detectProfile(record.typeCode, detected)) {
    record.profile = detected;
  }
  record.profile.pp16 = record.profile.kind == target::Kind::graphic &&
                        ((stored.flags & 16U) == 0U || (stored.flags & 2U) != 0U);
  return true;
}

} // namespace

bool TargetStore::begin() {
  persistent_ = preferences_.begin("tagtinker", false);
  if (!persistent_) {
    return false;
  }

  StoredTargets stored{};
  if (preferences_.getBytesLength("targets") != sizeof(stored) ||
      preferences_.getBytes("targets", &stored, sizeof(stored)) != sizeof(stored) ||
      stored.magic != storeMagic || stored.version != storeVersion || stored.count > capacity) {
    return true;
  }

  for (std::size_t index = 0; index < stored.count; ++index) {
    target::Record record{};
    if (unpack(stored.targets[index], record)) {
      char key[9]{};
      target::formatPlid(record.wirePlid, key);
      preferences_.getString(key, record.name.data(), record.name.size());
      records_[size_++] = record;
    }
  }
  return true;
}

std::size_t TargetStore::size() const { return size_; }

const target::Record* TargetStore::get(const std::size_t index) const {
  return index < size_ ? &records_[index] : nullptr;
}

int TargetStore::upsert(const target::Record& record) {
  for (std::size_t index = 0; index < size_; ++index) {
    if (records_[index].wirePlid == record.wirePlid) {
      records_[index] = record;
      save();
      return static_cast<int>(index);
    }
  }
  if (size_ >= capacity) {
    return -1;
  }
  records_[size_] = record;
  const int inserted = static_cast<int>(size_++);
  save();
  return inserted;
}

bool TargetStore::erase(const std::size_t index) {
  if (index >= size_) {
    return false;
  }
  char key[9]{};
  target::formatPlid(records_[index].wirePlid, key);
  if (persistent_)
    preferences_.remove(key);
  for (std::size_t cursor = index + 1U; cursor < size_; ++cursor) {
    records_[cursor - 1U] = records_[cursor];
  }
  records_[--size_] = {};
  save();
  return true;
}

bool TargetStore::save() {
  if (!persistent_) {
    return false;
  }
  StoredTargets stored{};
  stored.magic = storeMagic;
  stored.version = storeVersion;
  stored.count = static_cast<std::uint8_t>(size_);
  for (std::size_t index = 0; index < size_; ++index) {
    stored.targets[index] = pack(records_[index]);
    char key[9]{};
    target::formatPlid(records_[index].wirePlid, key);
    preferences_.putString(key, records_[index].name.data());
  }
  return preferences_.putBytes("targets", &stored, sizeof(stored)) == sizeof(stored);
}

} // namespace tagtinker
