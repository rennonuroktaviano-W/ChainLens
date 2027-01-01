import 'package:chainlens/services/api_client.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

void main() {
  ApiClient clientWith(http.Response response) => ApiClient(
    baseUrl: 'https://api.example.com/v1/',
    client: MockClient((_) async => response),
  );

  test('menggabungkan URL dan membaca JSON', () async {
    late Uri requested;
    final client = ApiClient(
      baseUrl: 'https://api.example.com/v1/',
      client: MockClient((request) async {
        requested = request.url;
        return http.Response('{"ok":true}', 200);
      }),
    );

    expect(await client.getJson('/status', query: {'a': '1'}), {'ok': true});
    expect(requested.toString(), 'https://api.example.com/v1/status?a=1');
  });

  test('menolak base URL kosong', () {
    expect(
      ApiClient(baseUrl: '').getJson('status'),
      throwsA(isA<ApiException>()),
    );
  });

  test('melaporkan status HTTP yang gagal', () {
    expect(
      clientWith(http.Response('', 503)).getJson('status'),
      throwsA(
        isA<ApiException>().having((e) => e.statusCode, 'statusCode', 503),
      ),
    );
  });

  test('menolak balasan yang bukan JSON', () {
    expect(
      clientWith(http.Response('<html>', 200)).getJson('status'),
      throwsA(isA<ApiException>()),
    );
  });
}
