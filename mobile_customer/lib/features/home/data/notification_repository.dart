import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../models/notification_item.dart';

final notificationRepositoryProvider = Provider<NotificationRepository>((ref) {
  return NotificationRepository(ref.watch(apiClientProvider));
});

/// Repository for customer notifications.
class NotificationRepository {
  final ApiClient _api;

  NotificationRepository(this._api);

  /// Fetch notifications for the current customer.
  Future<NotificationListResponse> getNotifications({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get<NotificationListResponse>(
      '/notifications',
      queryParameters: {
        'page': page,
        'limit': limit,
      },
      fromJsonT: NotificationListResponse.fromJson,
    );
    return response.data ??
        const NotificationListResponse(
          notifications: [],
          total: 0,
          unreadCount: 0,
        );
  }

  /// Mark a single notification as read.
  Future<void> markAsRead(String notificationId) async {
    await _api.patch('/notifications/$notificationId/read');
  }

  /// Mark all notifications as read.
  Future<void> markAllAsRead() async {
    await _api.post('/notifications/mark-all-read');
  }

  /// Get the current unread notification count.
  Future<int> getUnreadCount() async {
    final response = await _api.get<Map<String, dynamic>>(
      '/notifications/unread-count',
    );
    return (response.data?['count'] as num?)?.toInt() ?? 0;
  }

  /// Delete a notification.
  Future<void> deleteNotification(String notificationId) async {
    await _api.delete('/notifications/$notificationId');
  }
}
