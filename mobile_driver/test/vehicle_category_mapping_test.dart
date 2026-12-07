import 'package:flutter_test/flutter_test.dart';
import 'package:mobile_driver/core/utils/vehicle_labels.dart';

void main() {
  group('legacyVehicleTypeForCategoryCode', () {
    test('maps catalog vehicle codes to backend enum values', () {
      expect(legacyVehicleTypeForCategoryCode('PICKUP'), 'PICKUP');
      expect(legacyVehicleTypeForCategoryCode('VAN'), 'MINI_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('ISUZU'), 'MEDIUM_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('SINO_TRUCK'), 'HEAVY_TRUCK');
    });

    test('keeps legacy enum values unchanged', () {
      expect(legacyVehicleTypeForCategoryCode('PICKUP'), 'PICKUP');
      expect(legacyVehicleTypeForCategoryCode('MINI_TRUCK'), 'MINI_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('MEDIUM_TRUCK'), 'MEDIUM_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('HEAVY_TRUCK'), 'HEAVY_TRUCK');
    });

    test('normalizes case and whitespace', () {
      expect(legacyVehicleTypeForCategoryCode(' van '), 'MINI_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('Isuzu'), 'MEDIUM_TRUCK');
      expect(legacyVehicleTypeForCategoryCode('sino_truck'), 'HEAVY_TRUCK');
    });
  });
}
