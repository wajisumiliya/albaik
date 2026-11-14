import 'package:flutter_test/flutter_test.dart';
import 'package:albaik_payroll_portal/main.dart';
import 'package:albaik_payroll_portal/screens/login_screen.dart';

void main() {
  testWidgets('Application opens the login screen', (tester) async {
    await tester.pumpWidget(const AlBaikPayrollApp());

    expect(find.byType(LoginScreen), findsOneWidget);
  });
}
