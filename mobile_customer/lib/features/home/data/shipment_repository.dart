import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/api_client.dart';
import '../../../core/api_exceptions.dart';
import '../../../core/network_error_mapper.dart';
import '../models/shipment.dart';

abstract class ShipmentRepository {
  Future<List<Shipment>> getActiveShipments({String? accessToken});

  Future<List<Shipment>> getMyShipments({required String accessToken});

  Future<Shipment?> getShipmentDetail({
    required String accessToken,
    required String shipmentId,
  });

  Future<ShipmentCreateResult> createShipment({
    required String accessToken,
    required Map<String, dynamic> payload,
  });

  Future<Shipment?> customerConfirmReceipt({
    required String accessToken,
    required String shipmentId,
    required String status,
  });

  Future<bool> submitRating({
    required String accessToken,
    required String shipmentId,
    required int overallRating,
    required int punctualityRating,
    required int cargoSafetyRating,
    required String? feedback,
  });

  Future<Map<String, dynamic>> startMatching({
    required String accessToken,
    required String shipmentId,
  });

  Future<Map<String, dynamic>> cancelMatching({
    required String accessToken,
    required String shipmentId,
  });

  Future<List<Map<String, dynamic>>> eligibleDrivers({
    required String accessToken,
    required String shipmentId,
  });

  Future<Map<String, dynamic>> selectDriver({
    required String accessToken,
    required String shipmentId,
    required String driverUserId,
  });

  Future<Map<String, dynamic>> getOfferDetail({
    required String accessToken,
    required String offerId,
  });

  Future<Map<String, dynamic>> getPriceEstimate({
    String? accessToken,
    required Map<String, dynamic> payload,
  });

  Future<Map<String, dynamic>> getPricingCatalog();

  Future<Map<String, dynamic>> getPricingQuote({
    required Map<String, dynamic> payload,
  });

  Future<int> getActiveShipmentCount({required String accessToken});

  Future<int> getOnlineDriversCount({required String accessToken});

  Future<int> getPendingInvoiceCount({required String accessToken});
}

class ShipmentCreateResult {
  final bool success;
  final String? message;
  final String? shipmentId;
  final String? requestNo;
  final double? estimatedPrice;
  final String? currency;
  final Map<String, dynamic>? data;

  const ShipmentCreateResult({
    required this.success,
    this.message,
    this.shipmentId,
    this.requestNo,
    this.estimatedPrice,
    this.currency,
    this.data,
  });
}

class ApiShipmentRepository implements ShipmentRepository {
  final ApiClient _api;

  final _activeCountCache = _TtlCache<int>();
  final _onlineDriversCountCache = _TtlCache<int>();
  Future<int>? _activeCountInFlight;
  Future<int>? _onlineDriversCountInFlight;

  ApiShipmentRepository(this._api);

  @override
  Future<List<Shipment>> getActiveShipments({String? accessToken}) async {
    if (accessToken == null || accessToken.isEmpty) {
      return [];
    }
    try {
      final response = await _api.get<List<Shipment>>(
        '/shipments/my',
        queryParameters: {'status': 'active'},
        fromJsonListT: (list) => list
            .whereType<Map<String, dynamic>>()
            .map(_shipmentFromApi)
            .toList(),
      );
      return response.data ?? [];
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getActiveShipments');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  @override
  Future<List<Shipment>> getMyShipments({required String accessToken}) async {
    try {
      final response = await _api.get<List<Shipment>>(
        '/shipments/my',
        fromJsonListT: (list) => list
            .whereType<Map<String, dynamic>>()
            .map(_shipmentFromApi)
            .toList(),
      );
      return response.data ?? [];
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getMyShipments');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  @override
  Future<Shipment?> getShipmentDetail({
    required String accessToken,
    required String shipmentId,
  }) async {
    try {
      final response = await _api.get<Shipment>(
        '/shipments/$shipmentId',
        fromJsonT: _shipmentFromApi,
      );
      if (!response.success) return null;
      return response.data;
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getShipmentDetail');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  @override
  Future<ShipmentCreateResult> createShipment({
    required String accessToken,
    required Map<String, dynamic> payload,
  }) async {
    try {
      final response = await _api.post<Map<String, dynamic>>(
        '/shipments',
        data: payload,
      );
      final data = response.data;
      return ShipmentCreateResult(
        success: response.success,
        message: response.message,
        shipmentId: data?['id']?.toString(),
        requestNo: data?['requestNo']?.toString(),
        estimatedPrice: data?['estimatedPrice'] is num
            ? (data?['estimatedPrice'] as num).toDouble()
            : double.tryParse(data?['estimatedPrice']?.toString() ?? ''),
        currency: data?['currency']?.toString(),
        data: data,
      );
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'createShipment');
      return ShipmentCreateResult(
        success: false,
        message: NetworkErrorMapper.keyIfNetwork(e),
      );
    }
  }

  /// Whether [data] carries the fields `_shipmentFromApi` needs to build a
  /// complete [Shipment].
  ///
  /// The previous version of this check looked for `driverName`, which no
  /// shipment view has ever returned, so the completeness test always failed
  /// and every confirmation issued a second detail request. A failure of that
  /// cosmetic refresh was then surfaced to the customer as a failed
  /// confirmation, even though the server had already committed it.
  bool _isCompleteShipmentPayload(Map<String, dynamic> data) =>
      data.containsKey('id') &&
      data.containsKey('status') &&
      data.containsKey('estimatedPrice') &&
      data.containsKey('pickup') &&
      data.containsKey('destination');

  @override
  Future<Shipment?> customerConfirmReceipt({
    required String accessToken,
    required String shipmentId,
    required String status,
  }) async {
    try {
      final response = await _api.put<Map<String, dynamic>>(
        '/shipments/$shipmentId/customer-confirm',
        data: {'status': status},
      );

      if (!response.success) {
        throw ApiException(message: response.message ?? 'API returned error');
      }

      final data = response.data;
      if (data == null) throw Exception('Missing data in response');

      if (_isCompleteShipmentPayload(data)) {
        return _shipmentFromApi(data);
      }

      // Partial payload: refresh for the full entity, but never let that
      // cosmetic step turn a committed confirmation into a reported failure.
      try {
        final full = await getShipmentDetail(
          accessToken: accessToken,
          shipmentId: shipmentId,
        );
        if (full != null) return full;
      } catch (e) {
        NetworkErrorMapper.debugLog(e, 'customerConfirmReceipt:refresh');
      }

      return _shipmentFromApi(data);
    } catch (e) {
      if (kDebugMode) {
        debugPrint('ShipmentRepository.customerConfirmReceipt failed: $e');
      }
      rethrow;
    }
  }

  @override
  Future<bool> submitRating({
    required String accessToken,
    required String shipmentId,
    required int overallRating,
    required int punctualityRating,
    required int cargoSafetyRating,
    required String? feedback,
  }) async {
    try {
      final body = <String, dynamic>{
        'overallRating': overallRating,
        'punctualityRating': punctualityRating,
        'cargoSafetyRating': cargoSafetyRating,
      };
      if (feedback != null && feedback.isNotEmpty) {
        body['feedback'] = feedback;
      }

      final response = await _api.post<Map<String, dynamic>>(
        '/shipments/$shipmentId/ratings',
        data: body,
      );

      if (!response.success) {
        throw ApiException(message: response.message ?? 'API returned error');
      }
      return true;
    } catch (e) {
      if (kDebugMode) {
        debugPrint('ShipmentRepository.submitRating failed: $e');
      }
      rethrow;
    }
  }

  @override
  Future<Map<String, dynamic>> startMatching({
    required String accessToken,
    required String shipmentId,
  }) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/matching/$shipmentId/start',
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to start matching',
      );
    }
    return response.data ?? {};
  }

  @override
  Future<Map<String, dynamic>> cancelMatching({
    required String accessToken,
    required String shipmentId,
  }) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/matching/$shipmentId/cancel',
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to cancel matching',
      );
    }
    return response.data ?? {};
  }

  @override
  Future<List<Map<String, dynamic>>> eligibleDrivers({
    required String accessToken,
    required String shipmentId,
  }) async {
    final response = await _api.get<List<dynamic>>(
      '/matching/$shipmentId/eligible-drivers',
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to fetch eligible drivers',
      );
    }
    final data = response.data;
    if (data != null) {
      return data.whereType<Map<String, dynamic>>().toList();
    }
    throw Exception('Unexpected response format: expected data to be a list');
  }

  @override
  Future<Map<String, dynamic>> selectDriver({
    required String accessToken,
    required String shipmentId,
    required String driverUserId,
  }) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/matching/$shipmentId/select-driver',
      data: {'driverUserId': driverUserId},
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to select driver',
      );
    }
    return response.data ?? {};
  }

  @override
  Future<Map<String, dynamic>> getOfferDetail({
    required String accessToken,
    required String offerId,
  }) async {
    final response = await _api.get<Map<String, dynamic>>(
      '/matching/offers/$offerId',
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to get offer detail',
      );
    }
    return response.data ?? {};
  }

  @override
  Future<Map<String, dynamic>> getPriceEstimate({
    String? accessToken,
    required Map<String, dynamic> payload,
  }) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/shipments/estimate-price',
      data: payload,
    );
    if (!response.success) {
      throw ApiException(
        message: response.message ?? 'Failed to estimate price',
      );
    }
    return response.data ?? {};
  }

  @override
  @override
  Future<Map<String, dynamic>> getPricingCatalog() async {
    try {
      final response = await _api.get<Map<String, dynamic>>('/pricing/catalog');
      if (!response.success) {
        throw ApiException(message: response.message ?? 'Failed to fetch pricing catalog');
      }
      return response.data ?? {};
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getPricingCatalog');
      rethrow;
    }
  }

  @override
  Future<Map<String, dynamic>> getPricingQuote({
    required Map<String, dynamic> payload,
  }) async {
    try {
      final response = await _api.post<Map<String, dynamic>>(
        '/pricing/quote',
        data: payload,
      );
      if (!response.success) {
        throw ApiException(message: response.message ?? 'Failed to quote price');
      }
      return response.data ?? {};
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getPricingQuote');
      rethrow;
    }
  }
  @override
  Future<int> getActiveShipmentCount({required String accessToken}) async {
    if (_activeCountCache.isFresh) return _activeCountCache.value!;
    final inFlight = _activeCountInFlight;
    if (inFlight != null) return inFlight;
    final future = _fetchActiveShipmentCount();
    _activeCountInFlight = future;
    try {
      return await future;
    } finally {
      if (identical(_activeCountInFlight, future)) {
        _activeCountInFlight = null;
      }
    }
  }

  Future<int> _fetchActiveShipmentCount() async {
    try {
      final response = await _api.get<Map<String, dynamic>>(
        '/shipments/active-count',
      );
      final count = (response.data?['count'] as num?)?.toInt() ?? 0;
      _activeCountCache.store(count);
      return count;
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getActiveShipmentCount');
      final stale = _activeCountCache.value;
      if (stale != null) return stale;
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  @override
  Future<int> getOnlineDriversCount({required String accessToken}) async {
    if (_onlineDriversCountCache.isFresh) {
      return _onlineDriversCountCache.value!;
    }
    final inFlight = _onlineDriversCountInFlight;
    if (inFlight != null) return inFlight;
    final future = _fetchOnlineDriversCount();
    _onlineDriversCountInFlight = future;
    try {
      return await future;
    } finally {
      if (identical(_onlineDriversCountInFlight, future)) {
        _onlineDriversCountInFlight = null;
      }
    }
  }

  Future<int> _fetchOnlineDriversCount() async {
    try {
      final response = await _api.get<Map<String, dynamic>>(
        '/drivers/online-count',
      );
      final count = (response.data?['count'] as num?)?.toInt() ?? 0;
      _onlineDriversCountCache.store(count);
      return count;
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getOnlineDriversCount');
      final stale = _onlineDriversCountCache.value;
      if (stale != null) return stale;
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  @override
  Future<int> getPendingInvoiceCount({required String accessToken}) async {
    try {
      final response = await _api.get<Map<String, dynamic>>(
        '/payments/pending-count',
      );
      return (response.data?['count'] as num?)?.toInt() ?? 0;
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getPendingInvoiceCount');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) throw Exception(friendlyKey);
      rethrow;
    }
  }

  Shipment _shipmentFromApi(Map<String, dynamic> json) {
    final pickup = json['pickup'] as Map<String, dynamic>?;
    final destination = json['destination'] as Map<String, dynamic>?;
    final estimatedPrice = json['estimatedPrice'];
    final currency = json['currency']?.toString() ?? 'ETB';
    final status = json['status']?.toString() ?? 'pending';
    final createdAt =
        DateTime.tryParse(json['createdAt']?.toString() ?? '') ??
        DateTime.now();
    final scheduleType = json['scheduleType']?.toString();
    final scheduledAt = DateTime.tryParse(
      json['scheduledAt']?.toString() ?? '',
    )?.toLocal();
    final pickupWindowEnd = DateTime.tryParse(
      json['pickupWindowEnd']?.toString() ?? '',
    )?.toLocal();
    final pickupSchedule = DateTime.tryParse(
      json['pickupSchedule']?.toString() ?? '',
    )?.toLocal();

    final pickupLat = (pickup?['latitude'] as num?)?.toDouble();
    final pickupLng = (pickup?['longitude'] as num?)?.toDouble();
    final destinationLat = (destination?['latitude'] as num?)?.toDouble();
    final destinationLng = (destination?['longitude'] as num?)?.toDouble();

    final pickupLabel = pickup?['label']?.toString() ?? 'Pickup location';
    final pickupAddress = _composeAddress(pickup);
    final destinationLabel =
        destination?['label']?.toString() ?? 'Destination location';
    final destinationAddress = _composeAddress(destination);
    final totalPrice = json['totalPrice'];
    final totalValue = totalPrice is num
        ? totalPrice.toDouble()
        : double.tryParse(totalPrice?.toString() ?? '');
    final amountValue = estimatedPrice is num
        ? estimatedPrice.toDouble()
        : double.tryParse(estimatedPrice?.toString() ?? '') ?? 0.0;

    final pickupPhotoUrls =
        (json['pickupPhotoUrls'] as List?)?.map((e) => e.toString()).toList() ??
        [];
    final pickupDocumentUrl = json['pickupDocumentUrl']?.toString();
    final tripObj = json['trip'] as Map<String, dynamic>?;
    // pickup/delivery confirmation live on the Trip, so the backend nests them
    // under `trip`. Read the top level first and fall back to the nested object
    // so this keeps working whichever shape the endpoint returns. Reading only
    // the top level silently yielded null for every shipment, which made the
    // confirmation timeline permanently look incomplete.
    DateTime? readTripDate(String key) =>
        DateTime.tryParse(json[key]?.toString() ?? '') ??
        DateTime.tryParse(tripObj?[key]?.toString() ?? '');
    final pickupConfirmedAt = readTripDate('pickupConfirmedAt');
    final deliveryPhotoUrls =
        (json['deliveryPhotoUrls'] as List?)
            ?.map((e) => e.toString())
            .toList() ??
        [];
    final deliveryDocumentUrl = json['deliveryDocumentUrl']?.toString();
    final deliveryConfirmedAt = readTripDate('deliveryConfirmedAt');
    final customerConfirmedAt = DateTime.tryParse(
      json['customerConfirmedAt']?.toString() ?? '',
    );

    final contractPdfUrl = json['contractPdfUrl']?.toString();

    final driverObj = json['driver'] as Map<String, dynamic>?;

    final driverRatingRaw = driverObj?['ratingAvg'] ?? json['driverRating'];
    final driverRating = driverRatingRaw is num
        ? driverRatingRaw.toDouble()
        : double.tryParse(driverRatingRaw?.toString() ?? '') ?? 0.0;
    final driverName =
        json['driverName']?.toString() ??
        driverObj?['fullName']?.toString() ??
        'Unassigned';
    final driverPhone =
        json['driverPhone']?.toString() ?? driverObj?['phone']?.toString();

    final vehicleObj = json['vehicle'] as Map<String, dynamic>?;
    final vehiclePlateNumber = vehicleObj?['plateNumber']?.toString();
    final vehicleType = vehicleObj?['vehicleType']?.toString();
    final vehicleBrand = vehicleObj?['brand']?.toString();
    final vehicleModel = vehicleObj?['model']?.toString();

    return Shipment(
      id:
          json['id']?.toString() ??
          '', // UUID for API calls; requestNo is separate
      origin: pickupAddress.isNotEmpty ? pickupAddress : pickupLabel,
      destination: destinationAddress.isNotEmpty
          ? destinationAddress
          : destinationLabel,
      status: _formatStatus(status, scheduleType),
      date: createdAt,
      driverName: driverName,
      truckType: json['truckType']?.toString() ?? 'N/A',
      driverRating: driverRating,
      amount: '${_formatAmount(totalValue ?? amountValue)} $currency',
      cargoType: json['cargoType']?.toString(),
      weight: json['weightKg']?.toString(),
      loadDescription: json['cargoDescription']?.toString(),
      driverPhone: driverPhone,
      vehiclePlateNumber: vehiclePlateNumber,
      vehicleType: vehicleType,
      vehicleBrand: vehicleBrand,
      vehicleModel: vehicleModel,
      pickupPhotoUrls: pickupPhotoUrls,
      pickupDocumentUrl: pickupDocumentUrl,
      pickupConfirmedAt: pickupConfirmedAt,
      deliveryPhotoUrls: deliveryPhotoUrls,
      deliveryDocumentUrl: deliveryDocumentUrl,
      deliveryConfirmedAt: deliveryConfirmedAt,
      customerConfirmedAt: customerConfirmedAt,
      pickupLat: pickupLat,
      pickupLng: pickupLng,
      destinationLat: destinationLat,
      destinationLng: destinationLng,
      tripId: json['tripId']?.toString() ?? tripObj?['id']?.toString(),
      tripStatus: tripObj?['status']?.toString(),
      scheduleType: scheduleType,
      pickupSchedule: pickupSchedule,
      scheduledAt: scheduledAt,
      pickupWindowEnd: pickupWindowEnd,
      contractPdfUrl: contractPdfUrl,
    );
  }

  String _composeAddress(Map<String, dynamic>? location) {
    if (location == null) return '';
    final label = location['label']?.toString().trim() ?? '';
    final city = location['city']?.toString().trim() ?? '';

    if (label.isNotEmpty && label != 'null') {
      if (city.isNotEmpty && city != 'null') {
        return '$label • $city';
      }
      return label;
    }

    final parts = <String>[
      location['addressLine1']?.toString() ?? '',
      location['addressLine2']?.toString() ?? '',
      city,
      location['region']?.toString() ?? '',
    ].where((part) => part.trim().isNotEmpty && part != 'null').toList();
    return parts.join(', ');
  }

  String _formatStatus(String status, [String? scheduleType]) {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'Pending';
      case 'scheduled':
        return 'Scheduled';
      case 'matching':
        return 'Matching';
      case 'matching_failed':
        return 'No Driver Found';
      case 'driver_assigned':
        return scheduleType == 'scheduled'
            ? 'Driver Reserved'
            : 'Driver Assigned';
      case 'in_transit':
        return 'In Transit';
      case 'delivered':
        return 'Delivered';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      case 'active':
        return 'Active';
      default:
        return status.isEmpty
            ? 'Pending'
            : status[0].toUpperCase() + status.substring(1);
    }
  }

  String _formatAmount(double value) {
    final parts = value.toStringAsFixed(2).split('.');
    final intPart = parts[0];
    final decPart = parts[1];
    final buffer = StringBuffer();
    for (var i = 0; i < intPart.length; i++) {
      final remaining = intPart.length - i;
      buffer.write(intPart[i]);
      if (remaining > 1 && remaining % 3 == 1) {
        buffer.write(',');
      }
    }
    buffer.write('.');
    buffer.write(decPart);
    return buffer.toString();
  }
}

final shipmentRepositoryProvider = Provider<ShipmentRepository>((ref) {
  return ApiShipmentRepository(ref.watch(apiClientProvider));
});

/// Small in-memory TTL cache used to avoid refetching volatile home-screen
/// counters (active shipments, online drivers) on every rebuild. Falls back to
/// the last known value when the network is unavailable.
class _TtlCache<T> {
  final Duration ttl;
  T? _value;
  DateTime? _storedAt;

  _TtlCache({this.ttl = const Duration(seconds: 15)});

  bool get isFresh =>
      _value != null &&
      _storedAt != null &&
      DateTime.now().difference(_storedAt!) < ttl;

  T? get value => _value;

  void store(T value) {
    _value = value;
    _storedAt = DateTime.now();
  }
}
