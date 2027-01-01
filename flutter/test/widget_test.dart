import 'package:chainlens/app/app.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('Halaman awal tampil dan tema bisa diganti', (tester) async {
    await tester.pumpWidget(const ChainLensApp());
    expect(find.text('ChainLens'), findsOneWidget);

    Brightness brightness() =>
        Theme.of(tester.element(find.byType(Scaffold))).brightness;
    expect(brightness(), Brightness.light);

    await tester.tap(find.byTooltip('Ganti tema'));
    await tester.pumpAndSettle();
    expect(brightness(), Brightness.dark);
  });
}
