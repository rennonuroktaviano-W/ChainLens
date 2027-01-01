import 'package:material_ui/material_ui.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_theme.dart';
import 'router.dart';
import 'theme_controller.dart';

class ChainLensApp extends StatefulWidget {
  const ChainLensApp({super.key});

  @override
  State<ChainLensApp> createState() => _ChainLensAppState();
}

class _ChainLensAppState extends State<ChainLensApp> {
  final _themeController = ThemeController();

  @override
  void dispose() {
    _themeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ThemeScope(
      controller: _themeController,
      child: ValueListenableBuilder(
        valueListenable: _themeController,
        builder: (context, themeMode, _) => MaterialApp(
          title: AppConfig.appName,
          theme: AppTheme.light,
          darkTheme: AppTheme.dark,
          themeMode: themeMode,
          initialRoute: AppRoutes.home,
          routes: appRoutes,
        ),
      ),
    );
  }
}
