import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../models/trip.dart';

final tripRepositoryProvider = Provider<TripRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return TripRepository(apiClient);
});

/// Repository for driver trip operations.
class TripRepository {
  final ApiClient _api;

  TripRepository(this._api);

  /// Fetch the driver's active (ongoing) trips.
  Future<List<Trip>> getActiveTrips() async {
    final response = await _api.get<TripListResponse>(
      '/trips/my',
      queryParameters: {'status': 'active'},
      fromJsonT: TripListResponse.fromJson,
    );
    return response.data?.trips ?? [];
  }

  /// Fetch trip history (completed + cancelled).
  Future<List<Trip>> getTripHistory({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get<TripListResponse>(
      '/trips/my',
      queryParameters: {
        'page': page,
        'limit': limit,
        'status': 'delivered,cancelled',
      },
      fromJsonT: TripListResponse.fromJson,
    );
    return response.data?.trips ?? [];
  }

  /// Fetch all trips grouped.
  Future<TripListResponse> getTrips({
    String? status,
    int page = 1,
    int limit = 20,
  }) async {
    final params = <String, dynamic>{
      'page': page,
      'limit': limit,
    };
    if (status != null) params['status'] = status;

    final response = await _api.get<TripListResponse>(
      '/trips/my',
      queryParameters: params,
      fromJsonT: TripListResponse.fromJson,
    );
    return response.data ??
        TripListResponse(
          trips: [],
          total: 0,
          page: page,
          limit: limit,
          hasMore: false,
        );
  }

  /// Get a single trip by ID.
  Future<Trip?> getTripById(String tripId) async {
    final response = await _api.get<Trip>(
      '/trips/$tripId',
      fromJsonT: Trip.fromJson,
    );
    return response.data;
  }

  /// Transition trip status (e.g., cargo_picked → in_transit → delivered).
  /// Optionally attach photo URLs for cargo_picked and delivered transitions.
  Future<Trip> updateTripStatus(
    String tripId,
    String newStatus, {
    List<String>? photoUrls,
  }) async {
    final body = <String, dynamic>{'status': newStatus};
    if (photoUrls != null && photoUrls.isNotEmpty) {
      body['photoUrls'] = photoUrls;
    }
    final response = await _api.patch<Trip>(
      '/trips/$tripId/status',
      data: body,
      fromJsonT: Trip.fromJson,
    );
    if (response.data == null) {
      throw Exception('Failed to update trip status');
    }
    return response.data!;
  }

  /// Confirm pickup with up to 5 cargo photos.
  Future<Trip> confirmPickup(String tripId, List<String> photoUrls) async {
    final response = await _api.post<Trip>(
      '/trips/$tripId/pickup-confirm',
      data: {'photoUrls': photoUrls},
      fromJsonT: Trip.fromJson,
    );
    if (response.data == null) {
      throw Exception('Failed to confirm pickup');
    }
    return response.data!;
  }

  /// Activate a scheduled trip (transition from scheduled → assigned).
  Future<Trip> activateScheduledTrip(String tripId) async {
    final response = await _api.patch<Trip>(
      '/trips/$tripId/activate',
      fromJsonT: Trip.fromJson,
    );
    if (response.data == null) {
      throw Exception('Failed to activate scheduled trip');
    }
    return response.data!;
  }

  /// Fetch scheduled (upcoming) trips for the driver.
  Future<List<Trip>> getScheduledTrips() async {
    final response = await _api.get<TripListResponse>(
      '/trips/my',
      queryParameters: {'status': 'scheduled'},
      fromJsonT: TripListResponse.fromJson,
    );
    return response.data?.trips ?? [];
  }

  /// Confirm delivery with up to 5 delivery photos.
  Future<Trip> confirmDelivery(String tripId, List<String> photoUrls) async {
    final response = await _api.post<Trip>(
      '/trips/$tripId/delivery-confirm',
      data: {'photoUrls': photoUrls},
      fromJsonT: Trip.fromJson,
    );
    if (response.data == null) {
      throw Exception('Failed to confirm delivery');
    }
    return response.data!;
  }
}
