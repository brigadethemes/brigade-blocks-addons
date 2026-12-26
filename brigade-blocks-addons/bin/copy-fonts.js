/**
 * Copy the bundled Urbanist (latin) weights from @fontsource into assets/fonts.
 * Fonts are served locally — no requests to third-party font CDNs.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const src = path.join(
	__dirname,
	'..',
	'node_modules',
	'@fontsource',
	'urbanist',
	'files'
);
const dest = path.join( __dirname, '..', 'assets', 'fonts' );

fs.mkdirSync( dest, { recursive: true } );
for ( const weight of [ 400, 500, 600, 700 ] ) {
	const file = `urbanist-latin-${ weight }-normal.woff2`;
	fs.copyFileSync( path.join( src, file ), path.join( dest, file ) );
}
fs.copyFileSync(
	path.join( src, '..', 'LICENSE' ),
	path.join( dest, 'OFL.txt' )
);
// eslint-disable-next-line no-console -- CLI output.
console.log( 'Copied Urbanist fonts to assets/fonts' );
