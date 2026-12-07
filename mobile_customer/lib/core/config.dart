/// Centralized configuration for the mobile_customer app.
/// Compile-time values from `--dart-define` flags; see `.env.example` for the
/// full set. Missing flags fall back to development defaults.
library;

/// Backend API base URL.
/// Defaults to localhost for development. Pass the production value at build:
/// -dart-define=BASE_URL=https://yene-chinet-backend-loj0.onrender.com/api/v1
const String baseUrl =
    String.fromEnvironment('BASE_URL', defaultValue: 'https://yene-chinet-backend-loj0.onrender.com/api/v1');

/// Socket.IO server URL.
/// Derived from [baseUrl] by stripping "/api/v1" unless explicitly set.
const String _socketUrlOverride =
    String.fromEnvironment('SOCKET_URL', defaultValue: '');
String get socketUrl =>
    _socketUrlOverride.isNotEmpty
        ? _socketUrlOverride
        : baseUrl
            .replaceAll(RegExp(r'/api/v1/?$'), '')
            .replaceAll(RegExp(r'/+$'), '');

/// Resolve a possibly server-relative URL (e.g. "/contracts/x.pdf") against
/// the configured backend origin. Absolute URLs are returned unchanged.
String resolveDocUrl(String url) {
  if (url.trim().isEmpty) return url;
  final parsed = Uri.tryParse(url);
  if (parsed == null || parsed.hasScheme) return url;
  final base = Uri.tryParse(socketUrl);
  if (base == null || !base.hasScheme) return url;
  return base.resolve(url.trim()).toString();
}

/// Backend image upload proxy endpoint.
/// SECURITY: The ImgBB API key lives server-side only. Uploads go through the
/// authenticated /uploads/image proxy; never bundle the key in this binary.
/// -dart-define=IMGBB_UPLOAD_URL=https://yene-chinet-backend-loj0.onrender.com/api/v1/uploads/image
const String _imgbbUploadUrlOverride =
    String.fromEnvironment('IMGBB_UPLOAD_URL', defaultValue: '');
String get imgbbUploadUrl =>
    _imgbbUploadUrlOverride.isNotEmpty
        ? _imgbbUploadUrlOverride
        : '$baseUrl/uploads/image';

/// GebetaMap API key for map tiles, direction, and geocoding.
/// Pass a restricted production key at build time:
/// -dart-define=GEBETAMAP_API_KEY=...
const String gebetamapApiKey =
    String.fromEnvironment('GEBETAMAP_API_KEY', defaultValue: '');

/// GebetaMap raster tile URL template.
String get gebetamapTileUrl =>
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/// GebetaMap Direction API URL.
String get gebetamapDirectionUrl =>
    'https://mapapi.gebeta.app/api/route/direction';

/// GebetaMap Geocoding API URL.
String get gebetamapGeocodeUrl =>
    'https://mapapi.gebeta.app/api/geocode';

/// Enable scheduled shipment feature (default: false).
/// When enabled, shipment creation with pickupSchedule >= 3 hours away
/// enters the scheduled flow (status "scheduled").
/// When disabled, all pickupSchedule values are treated as instant.
const bool scheduledShipmentEnabled =
    bool.fromEnvironment('SCHEDULED_SHIPMENT_ENABLED', defaultValue: false);