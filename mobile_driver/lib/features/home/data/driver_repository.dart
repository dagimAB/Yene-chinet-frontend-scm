import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';

import '../../../core/api_client.dart';
import '../../../core/config.dart';
import '../../../core/image_media_type.dart';
import '../models/driver_profile.dart';
import '../../auth/providers/auth_provider.dart';

final driverRepositoryProvider = Provider<DriverRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  final authNotifier = ref.watch(authProvider.notifier);
  return DriverRepository(apiClient, authNotifier);
});

class DriverRepository {
  final ApiClient _api;
  final AuthNotifier _auth;

  DriverRepository(this._api, this._auth);

  Future<DriverProfile?> getMyDriverProfile() async {
    final response = await _api.get<DriverProfile>(
      '/drivers/me',
      fromJsonT: DriverProfile.fromJson,
    );
    return response.data;
  }

  Future<void> updateOnlineStatus(bool online) async {
    await _api.patch(
      '/drivers/me/status',
      data: {'onlineStatus': online},
    );
  }

  Future<Map<String, dynamic>?> registerDriver(
    Map<String, dynamic> data,
  ) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/drivers/register',
      data: data,
    );
    return response.data;
  }

  Future<String?> uploadProfilePicture(String filePath) async {
    final response = await _api.uploadFile<Map<String, dynamic>>(
      '/users/me/profile-picture',
      filePath: filePath,
      fieldName: 'profilePicture',
    );
    return response.data?['url']?.toString();
  }

  /// Set profile picture from an already uploaded ImgBB URL.
  Future<void> setProfilePictureUrl(String url) async {
    await _api.patch(
      '/users/me/profile-picture',
      data: {'profileImageUrl': url},
    );
  }

  /// Fetch the driver's vehicles list.
  Future<List<Map<String, dynamic>>> getMyVehicles() async {
    final response = await _api.get<List<dynamic>>('/vehicles/my');
    if (response.data == null) return [];
    return response.data!
        .map((e) => e is Map<String, dynamic>
            ? e
            : Map<String, dynamic>.from(e as Map))
        .toList();
  }

  /// Fetch public pricing catalog (vehicle categories, materials, units).
  Future<Map<String, dynamic>> getPricingCatalog() async {
    final response = await _api.get<Map<String, dynamic>>('/pricing/catalog');
    if (!response.success) {
      throw Exception(response.message ?? 'Failed to fetch pricing catalog');
    }
    return response.data ?? <String, dynamic>{};
  }
  Future<String> registerVehicle(Map<String, dynamic> vehicleData) async {
    final response = await _api.post<Map<String, dynamic>>(
      '/vehicles',
      data: vehicleData,
    );
    final data = response.data;
    if (data == null) throw Exception('No response data from vehicle creation');
    final vehicleId = data['id']?.toString() ?? data['data']?['id']?.toString();
    if (vehicleId == null || vehicleId.isEmpty) {
      throw Exception('Vehicle created but no ID returned');
    }
    return vehicleId;
  }

  /// Update driver profile fields (e.g. activeVehicleId).
  Future<void> updateDriver(Map<String, dynamic> data) async {
    await _api.patch('/drivers/me', data: data);
  }

  /// Upload an image to the backend image proxy using raw bytes (for file_picker).
  Future<String> uploadToImgBBFromBytes({
    required String fileName,
    required List<int> bytes,
  }) async {
    final token = await _auth.getValidAccessToken();
    if (token == null || token.isEmpty) {
      throw Exception('Not authenticated');
    }
    final request = http.MultipartRequest(
      'POST',
      Uri.parse(imgbbUploadUrl),
    );
    request.headers['Authorization'] = 'Bearer $token';
    request.files.add(
      http.MultipartFile.fromBytes(
        'image',
        bytes,
        filename: fileName,
        contentType: imageMediaTypeForBytes(bytes),
      ),
    );
    final streamedResponse = await request.send();
    final response = await http.Response.fromStream(streamedResponse);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception('ImgBB upload failed (${response.statusCode})');
    }
    final decoded = jsonDecode(response.body) as Map<String, dynamic>;
    final data = decoded['data'] as Map<String, dynamic>?;
    final displayUrl = data?['display_url']?.toString();
    final directUrl = data?['url']?.toString();
    final imageUrl = displayUrl ?? directUrl;
    if (imageUrl == null || imageUrl.isEmpty) {
      throw Exception('ImgBB did not return an image URL');
    }
    return imageUrl;
  }

  /// Upload an image to the backend image proxy and return the display URL.
  Future<String> uploadToImgBB(XFile file) async {
    final bytes = await file.readAsBytes();
    final token = await _auth.getValidAccessToken();
    if (token == null || token.isEmpty) {
      throw Exception('Not authenticated');
    }
    final request = http.MultipartRequest(
      'POST',
      Uri.parse(imgbbUploadUrl),
    );
    request.headers['Authorization'] = 'Bearer $token';

    request.files.add(
      http.MultipartFile.fromBytes(
        'image',
        bytes,
        filename: file.name,
        contentType: imageMediaTypeForBytes(bytes),
      ),
    );

    final streamedResponse = await request.send();
    final response = await http.Response.fromStream(streamedResponse);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception('ImgBB upload failed (${response.statusCode})');
    }

    final decoded = jsonDecode(response.body) as Map<String, dynamic>;
    final data = decoded['data'] as Map<String, dynamic>?;
    final displayUrl = data?['display_url']?.toString();
    final directUrl = data?['url']?.toString();

    final imageUrl = displayUrl ?? directUrl;
    if (imageUrl == null || imageUrl.isEmpty) {
      throw Exception('ImgBB did not return an image URL');
    }

    return imageUrl;
  }
}
