import globals from 'globals';
import pluginJs from '@eslint/js';

export default [
    { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } },
    {
        rules: {
            indent: ['error', 4],
            'linebreak-style': ['error', 'unix'],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
        },
    },
    {
        ignores: ['node_modules', 'public', 'build', 'dist'],
    },
    { languageOptions: { globals: globals.node } },
    pluginJs.configs.recommended,
];
