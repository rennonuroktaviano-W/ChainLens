abstract final class AppConfig {
  static const appName = 'ChainLens';

  /// Diisi saat menjalankan aplikasi: `--dart-define=API_BASE_URL=https://...`
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
}
