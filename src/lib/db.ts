import { init } from '@instantdb/react';
import schema from '../../instant.schema';

const APP_ID = import.meta.env.VITE_INSTANT_APP_ID as string | undefined;

export const isInstantConfigured = Boolean(
  APP_ID && APP_ID !== 'MY_INSTANT_APP_ID'
);

export const db = isInstantConfigured
  ? init({
      appId: APP_ID!,
      schema,
    })
  : null;
