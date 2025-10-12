import { WhiteLabel } from '@app/modules/core/tenant/types/tenant.type';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Tenant extends Document {
  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true, unique: true })
  subdomain: string;

  @Prop({ required: true })
  dbName: string;

  @Prop({
    type: Object,
    default: {
      whiteLabel: {
        site: {
          name: 'Nebula',
          shortName: 'Neb',
          description: 'Plataforma de análise de dados espaciais',
          keywords: ['analytics', 'data', 'space', 'dashboard'],
          author: 'Cosmos Tech Inc.',
          themeColor: '#1e1e2e',
          version: '1.0.0',
        },
        appearance: {
          colorScheme: {
            root: {
              '--background': 'oklch(0.141 0.005 285.823)',
              '--foreground': 'oklch(0.985 0 0)',
              '--card': 'oklch(0.141 0.005 285.823)',
              '--card-foreground': 'oklch(0.985 0 0)',
              '--popover': 'oklch(0.141 0.005 285.823)',
              '--popover-foreground': 'oklch(0.985 0 0)',
              '--primary': 'oklch(0.985 0 0)',
              '--primary-foreground': 'oklch(0.21 0.006 285.885)',
              '--secondary': 'oklch(0.274 0.006 286.033)',
              '--secondary-foreground': 'oklch(0.985 0 0)',
              '--muted': 'oklch(0.274 0.006 286.033)',
              '--muted-foreground': 'oklch(0.705 0.015 286.067)',
              '--accent': 'oklch(0.274 0.006 286.033)',
              '--accent-foreground': 'oklch(0.985 0 0)',
              '--destructive': 'oklch(0.396 0.141 25.723)',
              '--destructive-foreground': 'oklch(0.637 0.237 25.331)',
              '--border': 'oklch(0.274 0.006 286.033)',
              '--input': 'oklch(0.274 0.006 286.033)',
              '--ring': 'oklch(0.442 0.017 285.786)',
              '--chart-1': 'oklch(0.488 0.243 264.376)',
              '--chart-2': 'oklch(0.696 0.17 162.48)',
              '--chart-3': 'oklch(0.769 0.188 70.08)',
              '--chart-4': 'oklch(0.627 0.265 303.9)',
              '--chart-5': 'oklch(0.645 0.246 16.439)',
              '--sidebar': 'oklch(0.21 0.006 285.885)',
              '--sidebar-foreground': 'oklch(0.985 0 0)',
              '--sidebar-primary': 'oklch(0.488 0.243 264.376)',
              '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
              '--sidebar-accent': 'oklch(0.274 0.006 286.033)',
              '--sidebar-accent-foreground': 'oklch(0.985 0 0)',
              '--sidebar-border': 'oklch(0.274 0.006 286.033)',
              '--sidebar-ring': 'oklch(0.442 0.017 285.786)',
              '--radius': '0.625rem',
            },
            dark: true,
            preferredColorScheme: 'dark',
          },
          typography: {
            fontFamily: "'Inter', sans-serif",
            fontSizeBase: '16px',
            lineHeight: '1.5',
          },
        },
        branding: {
          logo: {
            light: '/assets/brand/logo-light.svg',
            dark: '/assets/brand/logo-dark.svg',
            alt: 'Nebula Analytics',
          },
          favicon: {
            ico: '/favicon.ico',
            svg: '/favicon.svg',
            appleTouchIcon: '/apple-touch-icon.png',
            manifest: '/site.webmanifest',
          },
          icons: {
            default: '/assets/icons/nebula-icon.svg',
            square: '/assets/icons/nebula-square.png',
            rounded: '/assets/icons/nebula-rounded.png',
          },
          social: {
            ogImage: '/assets/social/og-image.jpg',
            twitterImage: '/assets/social/twitter-card.jpg',
          },
        },
        features: {
          dashboard: true,
          analytics: true,
          reports: true,
          notifications: true,
          multiTenant: false,
        },
        metadata: {
          createdAt: '2023-11-15T08:00:00Z',
          updatedAt: '2024-02-20T14:30:00Z',
          license: 'Proprietary',
          termsOfService: 'https://nebula.example.com/terms',
          privacyPolicy: 'https://nebula.example.com/privacy',
        },
      },
    },
  })
  whitelabel: WhiteLabel;

  @Prop({
    type: Object,
    default: {
      public_key: '',
      private_key: '',
    },
  })
  keys: Record<string, string>;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);
