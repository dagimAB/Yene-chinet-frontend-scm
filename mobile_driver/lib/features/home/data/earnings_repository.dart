import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../models/earnings_summary.dart';

final earningsRepositoryProvider = Provider<EarningsRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return EarningsRepository(apiClient);
});

/// Repository for driver earnings and wallet operations.
class EarningsRepository {
  final ApiClient _api;

  EarningsRepository(this._api);

  /// Get the earnings summary for the dashboard.
  Future<EarningsSummary?> getEarningsSummary() async {
    final response = await _api.get<EarningsSummary>(
      '/drivers/me/earnings/summary',
      fromJsonT: EarningsSummary.fromJson,
    );
    return response.data;
  }

  /// Get the current wallet balance.
  Future<double> getBalance() async {
    final response = await _api.get<Map<String, dynamic>>(
      '/drivers/me/wallet',
    );
    if (response.data == null) {
      throw Exception('Failed to fetch wallet balance');
    }
    return (response.data!['balance'] as num).toDouble();
  }

  /// Get the full wallet view (balance, available balance, pending total).
  Future<WalletSummary?> getWallet() async {
    final response = await _api.get<WalletSummary>(
      '/drivers/me/wallet',
      fromJsonT: WalletSummary.fromJson,
    );
    return response.data;
  }

  /// Fetch paginated transaction history.
  Future<TransactionListResponse> getTransactions({
    int page = 1,
    int limit = 20,
    String? type,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
    };
    if (type != null) {
      queryParams['type'] = type;
    }

    final response = await _api.get<TransactionListResponse>(
      '/drivers/me/transactions',
      queryParameters: queryParams,
      fromJsonT: TransactionListResponse.fromJson,
    );
    return response.data ??
        TransactionListResponse(
          transactions: [],
          total: 0,
          page: page,
          limit: limit,
          hasMore: false,
        );
  }

  /// Fetch paginated withdrawal history.
  Future<WithdrawListResponse> getWithdrawals({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get<WithdrawListResponse>(
      '/drivers/me/withdrawals',
      queryParameters: {'page': page, 'limit': limit},
      fromJsonT: WithdrawListResponse.fromJson,
    );
    return response.data ??
        WithdrawListResponse(
          withdrawals: [],
          total: 0,
          page: page,
          limit: limit,
          hasMore: false,
        );
  }

  /// Submit a withdrawal request.
  Future<WithdrawResult> withdraw({
    required double amount,
    required String method,
    String? accountNumber,
    String? accountHolder,
    String? bankName,
    String? phone,
  }) async {
    final response = await _api.post<WithdrawResult>(
      '/drivers/me/withdraw',
      data: {
        'amount': amount,
        'method': method,
        if (accountNumber != null) 'accountNumber': accountNumber,
        if (accountHolder != null) 'accountHolder': accountHolder,
        if (bankName != null) 'bankName': bankName,
        if (phone != null) 'phone': phone,
      },
      fromJsonT: WithdrawResult.fromJson,
    );
    if (response.data == null) {
      throw Exception('Withdrawal failed: no response from server');
    }
    return response.data!;
  }
}
