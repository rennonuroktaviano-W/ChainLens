import 'dart:convert';

import 'package:http/http.dart' as http;

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => 'ApiException: $message';
}

/// Mengambil JSON dari API ChainLens.
class ApiClient {
  ApiClient({required this.baseUrl, http.Client? client})
    : _client = client ?? http.Client();

  final String baseUrl;
  final http.Client _client;

  Future<Object?> getJson(String path, {Map<String, String>? query}) async {
    if (baseUrl.isEmpty) {
      throw const ApiException('API_BASE_URL belum diisi.');
    }

    final base = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    final uri = Uri.parse('$base/${path.replaceFirst(RegExp(r'^/+'), '')}')
        .replace(queryParameters: query);

    final http.Response response;
    try {
      response = await _client.get(
        uri,
        headers: {'Accept': 'application/json'},
      );
    } on http.ClientException {
      throw const ApiException('Tidak bisa terhubung ke API.');
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(
        'API membalas status ${response.statusCode}.',
        statusCode: response.statusCode,
      );
    }

    try {
      return jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException {
      throw const ApiException('Balasan API bukan JSON yang valid.');
    }
  }

  void close() => _client.close();
}
