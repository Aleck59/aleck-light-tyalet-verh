// Внешний конвертер для Zigbee2MQTT (класть в config/zigbee2mqtt/external_converters/)
// Для ZHA этот файл не нужен — стандартные кластеры подхватываются автоматически.

import * as m from 'zigbee-herdsman-converters/lib/modernExtend';

export default {
    zigbeeModel: ['Light Tyalet Verh'],
    model: 'LIGHT-TYALET-VERH-H2',
    vendor: 'Aleck59',
    description: 'Zigbee-диммер верхнего света туалета на ESP32-H2 с PIR и BLE OTA',
    extend: [
        m.deviceEndpoints({
            endpoints: {
                light: 1,
                ble_ota: 2,
            },
        }),
        m.light({
            endpointNames: ['light'],
            effect: false,
            powerOnBehavior: false,
            configureReporting: true,
        }),
        m.occupancy({
            endpointNames: ['light'],
        }),
        m.temperature({
            endpointNames: ['light'],
        }),
        m.onOff({
            endpointNames: ['ble_ota'],
            powerOnBehavior: false,
            description: 'Перезагрузить устройство в режим обновления по Bluetooth (BLE OTA)',
        }),
    ],
};
