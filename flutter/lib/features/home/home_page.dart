import 'package:material_ui/material_ui.dart';

import '../../core/config/app_config.dart';
import '../../shared/widgets/app_scaffold.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return const AppScaffold(
      title: AppConfig.appName,
      body: Text('Fondasi mobile sudah siap. Fitur analisis belum dibuat.'),
    );
  }
}
