import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api_client.dart';
import '../../../core/api_exceptions.dart';
import '../../../core/config.dart';
import '../../../core/image_media_type.dart';
import '../../../core/network_error_mapper.dart';
import '../models/user_model.dart';
import '../../auth/providers/auth_provider.dart';

final profileRepositoryProvider = Provider<ProfileRepository>((ref) {
  return ProfileRepository(
    ref.watch(apiClientProvider),
    ref.watch(authProvider.notifier),
  );
});

class ProfileRepository {
  final ApiClient _api;
  final AuthNotifier _auth;

  ProfileRepository(this._api, this._auth);

  Future<UserModel?> getUserProfile(String accessToken) async {
    try {
      final response = await _api.get<UserModel>(
        '/users/me',
        fromJsonT: UserModel.fromJson,
      );
      return response.success ? response.data : null;
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'getUserProfile');
      return null;
    }
  }

  /// Update profile and/or address via PATCH /users/me
  Future<({bool success, String? message, UserModel? user})> updateProfile({
    required String accessToken,
    Map<String, dynamic>? profile,
    Map<String, dynamic>? address,
  }) async {
    try {
      final payload = <String, dynamic>{};
      if (profile != null) payload['profile'] = profile;
      if (address != null) payload['address'] = address;

      final response = await _api.patch<UserModel>(
        '/users/me',
        data: payload,
        fromJsonT: UserModel.fromJson,
      );

      return (
        success: response.success,
        message: response.message,
        user: response.success ? response.data : null,
      );
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'updateProfile');
      return (
        success: false,
        message: _friendlyMessage(e),
        user: null,
      );
    }
  }

  /// Update notification preference via PATCH /users/me
  Future<({bool success, String? message, UserModel? user})> updateNotificationsEnabled({
    required String accessToken,
    required bool enabled,
  }) async {
    try {
      final response = await _api.patch<UserModel>(
        '/users/me',
        data: {'notificationsEnabled': enabled},
        fromJsonT: UserModel.fromJson,
      );

      return (
        success: response.success,
        message: response.message,
        user: response.success ? response.data : null,
      );
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'updateNotificationsEnabled');
      return (
        success: false,
        message: _friendlyMessage(e),
        user: null,
      );
    }
  }

  /// Upload image bytes to the backend image proxy and return the hosted URL.
  ///
  /// Uses a dedicated Dio instance without the app's auth interceptors so the
  /// request is not double-authenticated; the backend supplies the ImgBB key.
  Future<String?> uploadToImgBB(Uint8List imageBytes) async {
    try {
      final token = await _auth.getValidAccessToken();
      if (token == null || token.isEmpty) {
        throw Exception('Not authenticated');
      }

      final dio = Dio();
      final formData = FormData.fromMap({
        'image': MultipartFile.fromBytes(
          imageBytes,
          filename: 'upload.jpg',
          contentType: imageMediaTypeForBytes(imageBytes),
        ),
      });

      final response = await dio.post<Map<String, dynamic>>(
        imgbbUploadUrl,
        data: formData,
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      final body = response.data;
      if (body != null && body['success'] == true && body['data'] is Map<String, dynamic>) {
        return (body['data'] as Map<String, dynamic>)['url'] as String?;
      }
      return null;
    } catch (e) {
      if (kDebugMode) debugPrint('ImgBB upload exception: $e');
      return null;
    }
  }

  /// Update profile picture URL on the backend
  Future<({bool success, String? message, String? imageUrl})>
  updateProfilePicture({
    required String accessToken,
    required String profileImageUrl,
  }) async {
    try {
      final response = await _api.patch<Map<String, dynamic>>(
        '/users/me/profile-picture',
        data: {'profileImageUrl': profileImageUrl},
      );

      final data = response.data;
      final uploadedUrl = data?['profileImageUrl'] as String?;
      return (
        success: response.success,
        message: response.message,
        imageUrl: response.success ? uploadedUrl : null,
      );
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'updateProfilePicture');
      return (
        success: false,
        message: _friendlyMessage(e),
        imageUrl: null,
      );
    }
  }

  /// Delete profile picture from the backend
  Future<({bool success, String? message})> deleteProfilePicture({
    required String accessToken,
  }) async {
    try {
      final response = await _api.delete<Map<String, dynamic>>(
        '/users/me/profile-picture',
      );
      return (success: response.success, message: response.message);
    } catch (e) {
      NetworkErrorMapper.debugLog(e, 'deleteProfilePicture');
      return (success: false, message: _friendlyMessage(e));
    }
  }

  /// Returns a friendly error key for transport errors, otherwise the
  /// server-provided message for API errors.
  String? _friendlyMessage(Object error) {
    final key = NetworkErrorMapper.keyIfNetwork(error);
    if (key != null) return key;
    if (error is ApiException) return error.message;
    return null;
  }
}