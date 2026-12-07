import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../../../core/network_error_mapper.dart';

abstract class PaymentRepository {
  Future<Map<String, dynamic>> initPayment({
    required String accessToken,
    required String freightRequestId,
    required double amount,
    String currency = 'ETB',
  });

  Future<Map<String, dynamic>> verifyPayment({
    required String accessToken,
    required String txRef,
  });
}

class PaymentRepositoryImpl implements PaymentRepository {
  final ApiClient _api;

  PaymentRepositoryImpl(this._api);

  @override
  Future<Map<String, dynamic>> initPayment({
    required String accessToken,
    required String freightRequestId,
    required double amount,
    String currency = 'ETB',
  }) async {
    try {
      final response = await _api.post<Map<String, dynamic>>(
        '/payments/init',
        data: {
          'freightRequestId': freightRequestId,
          'amount': amount,
          'currency': currency,
        },
      );
      return response.data ?? <String, dynamic>{};
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'initPayment');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) {
        throw Exception(friendlyKey);
      }
      rethrow;
    }
  }

  @override
  Future<Map<String, dynamic>> verifyPayment({
    required String accessToken,
    required String txRef,
  }) async {
    try {
      final response = await _api.get<Map<String, dynamic>>(
        '/payments/verify',
        queryParameters: {'tx_ref': txRef},
      );
      return response.data ?? <String, dynamic>{};
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'verifyPayment');
      final friendlyKey = NetworkErrorMapper.keyIfNetwork(e);
      if (friendlyKey != null) {
        throw Exception(friendlyKey);
      }
      rethrow;
    }
  }
}

final paymentRepositoryProvider = Provider<PaymentRepository>((ref) {
  return PaymentRepositoryImpl(ref.watch(apiClientProvider));
});