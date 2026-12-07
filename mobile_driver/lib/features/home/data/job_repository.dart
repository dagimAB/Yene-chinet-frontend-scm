import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../models/shipment_offer.dart';

final jobRepositoryProvider = Provider<JobRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return JobRepository(apiClient);
});

/// Repository for driver job/shipment-offer operations.
class JobRepository {
  final ApiClient _api;

  JobRepository(this._api);

  /// Fetch available shipment offers for the current driver.
  Future<List<ShipmentOffer>> getAvailableOffers({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get<OfferListResponse>(
      '/matching/offers',
      queryParameters: {
        'page': page,
        'limit': limit,
        'status': 'pending',
      },
      fromJsonT: OfferListResponse.fromJson,
    );
    return response.data?.offers ?? [];
  }

  /// Fetch all offers grouped by status (pending, accepted, rejected, etc.).
  Future<List<ShipmentOffer>> getOffersByStatus(String status, {
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get<OfferListResponse>(
      '/matching/offers',
      queryParameters: {
        'page': page,
        'limit': limit,
        'status': status,
      },
      fromJsonT: OfferListResponse.fromJson,
    );
    return response.data?.offers ?? [];
  }

  /// Accept a shipment offer. Returns the tripId on success.
  Future<String> acceptOffer(String offerId) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/matching/offers/$offerId/accept',
      fromJsonT: (json) => Map<String, dynamic>.from(json),
    );
    final data = response.data;
    final tripId = (data?['tripId'] ?? data?['id'])?.toString();
    if (tripId == null || tripId.isEmpty) {
      throw Exception(response.message ?? 'Failed to accept offer: missing tripId');
    }
    return tripId;
  }

  /// Reject a shipment offer.
  Future<void> rejectOffer(String offerId) async {
    await _api.post('/matching/offers/$offerId/reject');
  }

  /// Get details of a single offer.
  Future<ShipmentOffer?> getOfferById(String offerId) async {
    final response = await _api.get<ShipmentOffer>(
      '/matching/offers/$offerId',
      fromJsonT: ShipmentOffer.fromJson,
    );
    return response.data;
  }
}
