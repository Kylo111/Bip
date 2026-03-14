export default {
  testEnvironment: 'node',
  transform: {},
  injectGlobals: true,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'utils/**/*.js',
    'page/**/*.js',
    'app-side/**/*.js',
    '!**/__tests__/**',
    '!**/node_modules/**',
  ],
  testMatch: [
    '**/__tests__/**/*.test.js',
    '**/?(*.)+(spec|test).js',
  ],
  moduleNameMapper: {
    '^@zos/(.*)$': '<rootDir>/__mocks__/@zos/$1.js',
    '^@zeppos/(.*)$': '<rootDir>/__mocks__/@zeppos/$1.js',
  },
};
