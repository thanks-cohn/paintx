const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
	{
		ignores: [
			'dist/',
			'build/',
			'examples/',
			'playwright-report/',
			'**/.build/',
			'**/.results/',
			//third party code
			'src/js/libs/canvastotiff.js',
			'src/js/libs/gifjs/',
			'src/js/libs/glfx.js',
			'src/js/libs/imagefilters.js',
			'src/js/libs/jquery.translate.js',
			'src/js/libs/zoomView.js',
		],
	},
	js.configs.recommended,
	{
		files: ['extension/*.js'],
		languageOptions: { globals: { ...globals.browser, chrome: 'readonly' } },
	},
	{
		files: ['tests/paintx/*.cjs', 'tools/*.cjs'],
		languageOptions: { globals: {
			...globals.node, ...globals.browser, AppConfig: 'readonly', Layers: 'readonly',
			State: 'readonly', chrome: 'readonly', FileSave: 'readonly', DocumentFile: 'readonly',
		} },
	},
	{
		//only rules that find bugs: these report style, or code that is written this way on purpose
		rules: {
			'no-control-regex': 'off',
			'no-fallthrough': 'off',
			'no-prototype-builtins': 'off',
			'no-redeclare': 'off',
			'no-unused-vars': 'off',
			'no-useless-assignment': 'off',
			'no-useless-escape': 'off',
			'preserve-caught-error': 'off',
		},
	},
	{
		files: ['src/**/*.js'],
		languageOptions: {
			sourceType: 'module',
			globals: {
				...globals.browser,
				//provided by webpack
				$: 'readonly',
				jQuery: 'readonly',
				VERSION: 'readonly',
				require: 'readonly',
			},
		},
	},
	{
		files: ['src/js/unlimited/licensing/*.mjs', 'supabase/functions/**/*.mjs'],
		languageOptions: { globals: { ...globals.browser, chrome: 'readonly' } },
	},
	{
		files: ['tests/paintx/*.mjs'],
		languageOptions: { globals: globals.node },
	},
	{
		files: ['tools/**/*.mjs'],
		languageOptions: {
			sourceType: 'module',
			globals: globals.node,
		},
	},
	{
		//node scripts; tests also have code that runs in the page
		files: ['*.js', 'tests/**/*.js'],
		languageOptions: {
			sourceType: 'commonjs',
			globals: {
				...globals.node,
				...globals.browser,
			},
		},
	},
];
