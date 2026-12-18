import * as migration_20261218_184630_initial from './20261218_184630_initial';

export const migrations = [
  {
    up: migration_20261218_184630_initial.up,
    down: migration_20261218_184630_initial.down,
    name: '20261218_184630_initial'
  },
];
