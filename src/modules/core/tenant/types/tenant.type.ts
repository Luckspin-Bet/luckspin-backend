export type TentantType = {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  whitelabel: WhiteLabel;
};

export type WhiteLabel = {
  site: {
    name: string;
    shortName: string;
    description: string;
    keywords: string[];
    author: string;
    themeColor: string;
    version: string;
  };
  appearance: {
    colorScheme: {
      root: Record<string, string>;
      dark: boolean;
      preferredColorScheme: string;
    };
    typography: {
      fontFamily: string;
      fontSizeBase: string;
      lineHeight: string;
    };
  };
  branding: {
    logo: {
      light: string;
      dark: string;
      alt: string;
    };
    favicon: {
      ico: string;
      svg: string;
      appleTouchIcon: string;
      manifest: string;
    };
    icons: {
      default: string;
      square: string;
      rounded: string;
    };
    social: {
      ogImage: string;
      twitterImage: string;
    };
  };
  features: {
    dashboard: boolean;
    analytics: boolean;
    reports: boolean;
    notifications: boolean;
    multiTenant: boolean;
  };
  metadata: {
    createdAt: string;
    updatedAt: string;
    license: string;
    termsOfService: string;
    privacyPolicy: string;
  };
};
