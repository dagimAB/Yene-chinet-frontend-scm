import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/socket_events.dart';
import '../../features/home/providers/online_status_provider.dart';
import '../../features/home/providers/trip_provider.dart';
import '../../providers/socket_provider.dart';

class _LatestGpsPositionNotifier extends Notifier<LatLng?> {
  @override
  LatLng? build() => null;

  void update(LatLng pos) => state = pos;
}

final latestGpsPositionProvider =
    NotifierProvider<_LatestGpsPositionNotifier, LatLng?>(
      _LatestGpsPositionNotifier.new,
    );

final gpsBroadcastProvider = NotifierProvider<GpsBroadcastNotifier, void>(
  GpsBroadcastNotifier.new,
);

class GpsBroadcastNotifier extends Notifier<void> {
  StreamSubscription<Position>? _subscription;
  Position? _lastEmitted;
  DateTime? _lastEmittedTime;
  DateTime? _lastIdleEmittedTime;
  bool _starting = false;
  String? _tripIdHint;
  String? _tripStatusHint;

  static const double _minDistanceM = 10.0;
  static const Duration _minInterval = Duration(seconds: 3);
  static const Duration _idleInterval = Duration(seconds: 60);
  static const Set<String> _liveTripStatuses = {
    'assigned',
    'driver_arriving',
    'cargo_picked',
    'in_transit',
    'arrived_at_dropoff',
  };

  @override
  void build() {
    ref.onDispose(() => stopBroadcast());
  }

  Future<void> startBroadcast() async {
    if (_subscription != null || _starting) return;
    _starting = true;

    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) return;

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) return;
      }
      if (permission == LocationPermission.deniedForever) return;

      _subscription = Geolocator.getPositionStream(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          distanceFilter: 10,
        ),
      ).listen(_onPosition);
    } catch (_) {
      // Permission or stream error — GPS broadcast won't run.
    } finally {
      _starting = false;
    }
  }

  void bindTrip({required String tripId, String? status}) {
    _tripIdHint = tripId;
    _tripStatusHint = status;
    if (kDebugMode) {
      debugPrint(
        'GpsBroadcast bound to tripId=$tripId'
        '${status == null ? '' : ' status=$status'}',
      );
    }
  }

  void clearTripBinding() {
    _tripIdHint = null;
    _tripStatusHint = null;
  }

  void _onPosition(Position position) {
    final pos = LatLng(position.latitude, position.longitude);

    ref.read(latestGpsPositionProvider.notifier).update(pos);

    if (_lastEmitted != null) {
      final distance = Geolocator.distanceBetween(
        _lastEmitted!.latitude,
        _lastEmitted!.longitude,
        position.latitude,
        position.longitude,
      );
      final elapsed = DateTime.now().difference(_lastEmittedTime!);
      if (distance < _minDistanceM && elapsed < _minInterval) return;
    }

    final activeTrip = ref.read(activeTripProvider).asData?.value;
    final tripId = activeTrip?.id ?? _tripIdHint;
    final tripStatus = activeTrip?.status ?? _tripStatusHint;

    final socketService = ref.read(socketServiceProvider);
    if (!socketService.isConnected) {
      if (kDebugMode) {
        debugPrint('GpsBroadcast skipped: socket is not connected');
      }
      return;
    }

    if (tripId != null && tripId.isNotEmpty && tripStatus != null && _liveTripStatuses.contains(tripStatus)) {
      // Active trip broadcast — high frequency
      final payload = <String, dynamic>{
        'lat': position.latitude,
        'lng': position.longitude,
        'tripId': tripId,
        if (position.speed >= 0) 'speed': position.speed,
        if (position.heading >= 0) 'heading': position.heading,
        if (position.accuracy >= 0) 'accuracy': position.accuracy,
      };

      socketService.emit(SocketEvents.gpsUpdate, payload);

      _lastEmitted = position;
      _lastEmittedTime = DateTime.now();
    } else {
      // Idle broadcast — lower frequency (every 60s) when online
      final isOnline = ref.read(onlineStatusProvider);
      if (!isOnline) return;

      final idleElapsed = _lastIdleEmittedTime == null
          ? Duration(hours: 1)
          : DateTime.now().difference(_lastIdleEmittedTime!);
      if (idleElapsed < _idleInterval) return;

      final payload = <String, dynamic>{
        'lat': position.latitude,
        'lng': position.longitude,
        'online': true,
      };

      socketService.emit(SocketEvents.gpsUpdate, payload);

      _lastIdleEmittedTime = DateTime.now();
    }
  }

  void stopBroadcast() {
    _subscription?.cancel();
    _subscription = null;
    _lastEmitted = null;
    _lastEmittedTime = null;
    _lastIdleEmittedTime = null;
    _starting = false;
    clearTripBinding();
  }

  /// Immediately publish the current fix as an idle GPS update so the driver
  /// seeds the backend GEO index right away (e.g. on going online), instead of
  /// waiting for the next movement-triggered stream event.
  Future<void> publishCurrentPosition() async {
    LatLng? pos;
    try {
      final position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
        ),
      );
      pos = LatLng(position.latitude, position.longitude);
    } catch (_) {
      pos = ref.read(latestGpsPositionProvider);
    }
    if (pos == null) return;
    _emitIdleUpdate(pos);
  }

  void _emitIdleUpdate(LatLng pos) {
    final socketService = ref.read(socketServiceProvider);
    if (!socketService.isConnected) {
      if (kDebugMode) {
        debugPrint('GpsBroadcast skipped: socket is not connected');
      }
      return;
    }
    final isOnline = ref.read(onlineStatusProvider);
    if (!isOnline) return;

    socketService.emit(SocketEvents.gpsUpdate, {
      'lat': pos.latitude,
      'lng': pos.longitude,
      'online': true,
    });
    _lastIdleEmittedTime = DateTime.now();
    _lastEmitted = null;
    _lastEmittedTime = null;
  }
}
