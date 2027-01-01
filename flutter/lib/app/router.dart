import 'package:material_ui/material_ui.dart';

import '../features/home/home_page.dart';

abstract final class AppRoutes {
  static const home = '/';
}

final Map<String, WidgetBuilder> appRoutes = {
  AppRoutes.home: (_) => const HomePage(),
};
