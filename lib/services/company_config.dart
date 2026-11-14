/// AL BAIK's own company information; no inherited address or registration data.
class CompanyConfig {
  static const companyName = 'AL BAIK SPEED MART';
  static const companyAddress = String.fromEnvironment('COMPANY_ADDRESS');
  static const companyPhone = String.fromEnvironment('COMPANY_PHONE');
  static const companyRegistration =
      String.fromEnvironment('COMPANY_REGISTRATION');
}
