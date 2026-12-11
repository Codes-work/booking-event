const { createDefaultEsmPreset } = require('ts-jest');

const presetConfig = createDefaultEsmPreset({
    tsconfig: './tsconfig.json',
});

module.exports = {
    ...presetConfig,
    testEnvironment: 'node',
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
};