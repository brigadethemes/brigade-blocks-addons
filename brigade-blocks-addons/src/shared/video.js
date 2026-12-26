/**
 * Detect the provider of a video URL. Mirrors wpbb_parse_video_url() in render.php.
 *
 * @param {string} url Video URL.
 * @return {{provider: string, id: string}} provider is youtube | vimeo | file | ''.
 */
export default function parseVideoUrl( url ) {
	if ( ! url ) {
		return { provider: '', id: '' };
	}
	const yt = url.match(
		/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
	);
	if ( yt ) {
		return { provider: 'youtube', id: yt[ 1 ] };
	}
	const vimeo = url.match( /vimeo\.com\/(?:video\/)?(\d+)/ );
	if ( vimeo ) {
		return { provider: 'vimeo', id: vimeo[ 1 ] };
	}
	if ( /\.(mp4|webm|ogv|ogg|mov|m4v)(\?.*)?$/i.test( url ) ) {
		return { provider: 'file', id: '' };
	}
	return { provider: '', id: '' };
}
