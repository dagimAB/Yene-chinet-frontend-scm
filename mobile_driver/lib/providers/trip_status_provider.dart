import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/socket_events.dart';
import 'socket_provider.dart';

class TripStatus {
  final String tripId;
  final String status;

  const TripStatus({required this.tripId, required this.status});
}

final tripStatusProvider =
    NotifierProvider<TripStatusNotifier, TripStatus?>(
  TripStatusNotifier.new,
);

class TripStatusNotifier extends Notifier<TripStatus?> {
  String? _listeningTripId;
  Function()? _offHandle;

  @override
  TripStatus? build() {
    ref.onDispose(() => _removeListener());
    return null;
  }

  void startListening(String tripId) {
    if (_listeningTripId == tripId) return;
    _removeListener();

    _listeningTripId = tripId;

    _offHandle = ref.read(socketServiceProvider).on(
      SocketEvents.tripStatusUpdate,
      _onTripStatusUpdate,
    );

    ref.read(socketServiceProvider).joinRoom('trip:$tripId');
  }

  void stopListening() {
    if (_listeningTripId == null) return;
    final tripId = _listeningTripId!;
    _removeListener();
    ref.read(socketServiceProvider).leaveRoom('trip:$tripId');
  }

  void _onTripStatusUpdate(dynamic data) {
    if (data is! Map) return;
    final tripId = data['tripId'] as String?;
    final status = data['status'] as String?;
    if (tripId != null && status != null) {
      state = TripStatus(tripId: tripId, status: status);
    }
  }

  void _removeListener() {
    _offHandle?.call();
    _offHandle = null;
    _listeningTripId = null;
  }
}
