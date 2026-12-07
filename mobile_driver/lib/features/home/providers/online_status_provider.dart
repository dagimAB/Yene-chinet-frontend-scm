import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/gps_broadcast_provider.dart';
import '../../../../core/socket_events.dart';
import '../../../providers/socket_provider.dart';
import '../data/driver_repository.dart';

final onlineStatusProvider = NotifierProvider<OnlineStatusNotifier, bool>(
  OnlineStatusNotifier.new,
);

class OnlineStatusNotifier extends Notifier<bool> {
  @override
  bool build() {
    _initFromBackend();
    return false;
  }

  Future<void> _initFromBackend() async {
    try {
      final profile = await ref.read(driverRepositoryProvider).getMyDriverProfile();
      if (profile != null) {
        state = profile.onlineStatus;
      }
    } catch (_) {
      // Remain false on failure
    }
  }

  void _emitStatus(bool online) {
    final socket = ref.read(socketServiceProvider);
    if (socket.isConnected) {
      socket.emit(SocketEvents.driverStatus, {'online': online});
    }
  }

  Future<void> toggle() async {
    final next = !state;
    final previous = state;
    state = next;
    _emitStatus(next);
    try {
      await ref.read(driverRepositoryProvider).updateOnlineStatus(next);
      if (next) {
        await ref.read(gpsBroadcastProvider.notifier).publishCurrentPosition();
      }
    } catch (e) {
      state = previous;
      _emitStatus(previous);
      rethrow;
    }
  }
}
