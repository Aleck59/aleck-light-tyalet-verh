# Aleck Light Tyalet Verh H2

Zigbee-диммер верхнего света туалета (PWM 750 Гц + датчик движения PIR + настенный выключатель) с обновлением прошивки по Bluetooth на плате **ESP32-H2** (ESPHome).

Сделан на той же платформе и базе, что и [Aleck59/smart_osmos](https://github.com/Aleck59/smart_osmos), [Aleck59/domofon-button](https://github.com/Aleck59/domofon-button) и [Aleck59/aleck-fan-pwm](https://github.com/Aleck59/aleck-fan-pwm):
- **ESP32-H2** (`esp-idf`, `4MB` Flash);
- **Zigbee Router** с раздельным запуском радио через перезагрузку (RTC-флаг) и **watchdog 15 минут** (если сеть Zigbee недоступна, контроллер перезагружается раз в 15 минут, пока сеть не станет доступна);
- **BLE OTA** (`esphome/components/esp32_ble_ota`) + веб-прошивальщик [`web/index.html`](web/index.html) + поддержка интеграции Home Assistant **ESP32 BLE OTA** ([Aleck59/ha-esp32-ble-ota](https://github.com/Aleck59/ha-esp32-ble-ota)).

## Состав проекта

```
esphome/
  light-tyalet-verh-h2.yaml     ← основной конфиг (все пины, ШИМ и таймауты в substitutions)
  partitions.csv                ← OTA-разделы (app0/app1) + разделы Zigbee (zb_storage/zb_fct)
  components/esp32_ble_ota/     ← компонент BLE OTA (MIT)
  components/zigbee/            ← локальный компонент Zigbee с раздельным радио для BLE OTA
homed/light_tyalet_verh.json    ← описание устройства для HOMEd Zigbee
z2m/light_tyalet_verh_h2.js     ← внешний конвертер для Zigbee2MQTT
web/index.html                  ← прошивка по Web Bluetooth прямо из Chrome/Edge
docs/WIRING.md                  ← распиновка и подключение
.github/workflows/firmware.yml  ← автосборка прошивки в GitHub Actions
.github/workflows/release.yml   ← публикация релизов (*.ota.bin / *.factory.bin) по тегу v*
```

## Zigbee Endpoints

| Endpoint | Назначение | Кластеры |
|----------|------------|----------|
| **1** | Свет и датчики | `ON_OFF` (`0x0006` — вкл/выкл), `LEVEL` (`0x0008` — яркость 0–255), `OCCUPANCY_SENSING` (`0x0406` — PIR-датчик движения), `TEMPERATURE_MEASUREMENT` (`0x0402` — температура чипа) |
| **2** | Сервисный режим BLE OTA | `ON_OFF` (`0x0006` — включение перезагружает плату в режим BLE OTA на 5 минут) |

## Watchdog Zigbee

В обычном режиме работы (вне BLE OTA), если контроллер не подключён к сети Zigbee более **15 минут** (`zb_watchdog_timeout_ms: "900000"`), он автоматически перезагружается и повторяет попытку подключения каждые 15 минут, пока сеть Zigbee не станет доступна. Локальное управление светом от выключателя при этом продолжает работать.

## Первая прошивка и обновления

1. **Первый раз** — прошейте `light-tyalet-verh-h2.factory.bin` по USB (нужно один раз, чтобы записать `partitions.csv`):
   ```bash
   esphome compile esphome/light-tyalet-verh-h2.yaml
   esphome upload esphome/light-tyalet-verh-h2.yaml
   ```
   *(Требуется ESPHome `>= 2026.6.0`, либо скачайте готовые бинарники из [Releases](../../releases).)*
2. **Дальнейшие обновления по Bluetooth** (через **Home Assistant `ha-esp32-ble-ota`** или [`web/index.html`](web/index.html)):
   - Переведите устройство в режим BLE OTA удалённо — включите переключатель на **endpoint 2** в Home Assistant / HOMEd, либо локально — **5 быстрых нажатий кнопки `BOOT`** на плате (или **5 быстрых переключений** настенного выключателя); светодиод на плате начнёт мигать синим.
   - Удержание кнопки **`BOOT` 5 секунд** (или 3 быстрых переключения выключателя) сбрасывает привязку Zigbee.
   - Прошейте `light-tyalet-verh-h2.ota.bin` (имя устройства `TYALET LIGHT`, пароль по умолчанию `OeN12345`).
   - Если прошивку не начать за 5 минут, контроллер сам перезагрузится обратно в Zigbee.
