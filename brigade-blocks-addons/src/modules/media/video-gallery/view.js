/**
 * Video Gallery — "play in place": on click, swap the poster for the player inside the
 * tile. (Lightbox mode is handled by the shared lightbox script.) The player loads only
 * now, so no third-party code runs until a visitor chooses to watch.
 */
document.addEventListener( 'click', ( event ) => {
	const link = event.target.closest( 'a[data-wpbb-inline-video]' );
	if ( ! link || event.metaKey || event.ctrlKey || event.shiftKey ) {
		return;
	}
	event.preventDefault();

	const type = link.dataset.type;
	const src = link.dataset.src || '';
	let player;
	if ( type === 'youtube' || type === 'vimeo' ) {
		player = document.createElement( 'iframe' );
		player.src =
			type === 'youtube'
				? `https://www.youtube-nocookie.com/embed/${ encodeURIComponent(
						src
				  ) }?autoplay=1&rel=0&modestbranding=1`
				: `https://player.vimeo.com/video/${ encodeURIComponent(
						src
				  ) }?autoplay=1&dnt=1`;
		player.allow =
			'autoplay; fullscreen; picture-in-picture; encrypted-media';
		player.allowFullscreen = true;
		player.title =
			link.dataset.caption || link.getAttribute( 'aria-label' ) || '';
	} else {
		player = document.createElement( 'video' );
		player.src = src;
		player.controls = true;
		player.autoplay = true;
		player.playsInline = true;
	}

	// Replace the link with the tile containing the player, keeping the layout.
	const media = link.querySelector( '.wpbb-vgallery__media' );
	media.querySelector( '.wpbb-vgallery__play' )?.remove();
	media.appendChild( player );
	link.replaceWith( media );
	player.focus();
} );
