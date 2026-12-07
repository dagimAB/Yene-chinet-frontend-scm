/// Generic wrapper for the backend's JSON envelope:
/// `{ "success": true, "data": T, "message": "..." }`
class ApiResponse<T> {
  final bool success;
  final T? data;
  final String? message;

  const ApiResponse({
    required this.success,
    this.data,
    this.message,
  });

  factory ApiResponse.fromJson(
    Map<String, dynamic> json, {
    T Function(Map<String, dynamic>)? fromJsonT,
    T Function(List<dynamic>)? fromJsonListT,
  }) {
    T? parsedData;

    final rawData = json['data'];
    if (rawData != null) {
      if (fromJsonT != null && rawData is Map) {
        parsedData = fromJsonT(Map<String, dynamic>.from(rawData));
      } else if (fromJsonListT != null && rawData is List) {
        parsedData = fromJsonListT(rawData);
      } else if (rawData is T) {
        parsedData = rawData;
      } else if (rawData is Map && (T == dynamic || T == (Map<String, dynamic>))) {
        parsedData = Map<String, dynamic>.from(rawData) as T;
      }
    }

    return ApiResponse<T>(
      success: json['success'] == true,
      data: parsedData,
      message: json['message']?.toString(),
    );
  }
}

/// Paginated response wrapper.
class PaginatedResponse<T> {
  final List<T> items;
  final int total;
  final int page;
  final int limit;
  final bool hasMore;

  const PaginatedResponse({
    required this.items,
    required this.total,
    required this.page,
    required this.limit,
    required this.hasMore,
  });

  factory PaginatedResponse.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromJsonT,
  ) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    final list = (data['items'] as List<dynamic>?)
            ?.map((e) => fromJsonT(e as Map<String, dynamic>))
            .toList() ??
        [];

    return PaginatedResponse(
      items: list,
      total: (data['total'] as num?)?.toInt() ?? 0,
      page: (data['page'] as num?)?.toInt() ?? 1,
      limit: (data['limit'] as num?)?.toInt() ?? 20,
      hasMore: (data['hasMore'] as bool?) ?? false,
    );
  }
}
