module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    roots: ['<rootDir>/src'],
    testMatch: ['**/*.test.ts', '**/*.test.tsx'],
    setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
    moduleNameMapper: {
        '\\.(css|less|sass|scss)$': 'identity-obj-proxy',
    },
    transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'tsconfig.jest.json' }],
        '^.+\\.js$': ['ts-jest', { tsconfig: 'tsconfig.jest.json' }],
    },
    transformIgnorePatterns: ['/node_modules/(?!lodash-es/|kdbush/|franc-min/|trigram-utils/|n-gram/|collapse-white-space/)'],
    collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.stories.tsx', '!src/main.tsx', '!src/setupTests.ts'],
    coverageThreshold: {
        global: {
            branches: 35,
            functions: 45,
            lines: 45,
            statements: 45,
        },
    },
};
