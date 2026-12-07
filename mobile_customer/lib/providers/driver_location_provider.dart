import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../core/socket_events.dart';
import 'socket_provider.dart';

final driverLocationProvider =
    NotifierProvider<DriverLocationNotifier, LatLng?>(
      DriverLocationNotifier.new,
    );

class DriverLocationNotifier extends Notifier<LatLng?> {
  String? _listeningTripId;
  Function()? _offHandle;

  @override
  LatLng? build() {
    ref.onDispose(() => _removeListener());
    return null;
  }

  void startListening(String tripId) {
    if (_listeningTripId == tripId) return;
    _removeListener();

    _listeningTripId = tripId;

    _offHandle = ref
        .read(socketServiceProvider)
        .on(SocketEvents.driverLocation, _onDriverLocation);

    ref.read(socketProvider.notifier).joinTripRoom(tripId);
  }

  void stopListening() {
    if (_listeningTripId == null) return;
    final tripId = _listeningTripId!;
    _removeListener();
    ref.read(socketProvider.notifier).leaveTripRoom(tripId);
    _listeningTripId = null;
  }

  dynamic _onDriverLocation(dynamic data) {
    if (data is! Map) return null;
    updateFromPayload(data);
    return null;
  }

  void updateFromPayload(Map data) {
    final lat =
        (data['lat'] as num?)?.toDouble() ??
        (data['latitude'] as num?)?.toDouble();
    final lng =
        (data['lng'] as num?)?.toDouble() ??
        (data['longitude'] as num?)?.toDouble();
    if (lat != null && lng != null) {
      state = LatLng(lat, lng);
    }
  }

  void _removeListener() {
    _offHandle?.call();
    _offHandle = null;
  }
}
