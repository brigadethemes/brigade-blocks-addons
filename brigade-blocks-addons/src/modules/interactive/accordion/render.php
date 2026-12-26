<?php
/**
 * Accordion — server render. Items render themselves (accordion-item/render.php).
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered items.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$wpbb_variant  = wpbb_enum( wpbb_attr( $attributes, 'variant' ), array( 'card', 'divided', 'boxed' ) );
$wpbb_icon     = wpbb_enum( wpbb_attr( $attributes, 'iconStyle' ), array( 'plus', 'chevron' ) );
$wpbb_position = wpbb_enum( wpbb_attr( $attributes, 'iconPosition' ), array( 'right', 'left' ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-accordion', 'is-variant-' . $wpbb_variant, 'is-icon-' . $wpbb_icon, 'is-icon-' . $wpbb_position ) ) )
);

// FAQPage structured data built from item titles and their rendered answers.
$wpbb_schema = '';
if ( ! empty( $attributes['faqSchema'] ) ) {
	$wpbb_faq = array();
	foreach ( $block->inner_blocks as $wpbb_item ) {
		$wpbb_question = wp_strip_all_tags( isset( $wpbb_item->attributes['title'] ) ? $wpbb_item->attributes['title'] : '' );
		$wpbb_answer   = '';
		foreach ( $wpbb_item->inner_blocks as $wpbb_inner ) {
			$wpbb_answer .= $wpbb_inner->render();
		}
		$wpbb_answer = trim( wp_kses( $wpbb_answer, array( 'p' => array(), 'br' => array(), 'strong' => array(), 'em' => array(), 'ul' => array(), 'ol' => array(), 'li' => array(), 'a' => array( 'href' => true ) ) ) );
		if ( '' !== $wpbb_question && '' !== $wpbb_answer ) {
			$wpbb_faq[] = array(
				'@type'          => 'Question',
				'name'           => $wpbb_question,
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => $wpbb_answer,
				),
			);
		}
	}
	if ( $wpbb_faq ) {
		$wpbb_schema = wp_json_encode(
			array(
				'@context'   => 'https://schema.org',
				'@type'      => 'FAQPage',
				'mainEntity' => $wpbb_faq,
			),
			JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG
		);
	}
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( $wpbb_wrapper ),
	wp_kses( $content, wpbb_allowed_html() )
);

// JSON-LD is printed by WordPress, which escapes it for a script element.
if ( is_string( $wpbb_schema ) && '' !== $wpbb_schema ) {
	wp_print_inline_script_tag( $wpbb_schema, array( 'type' => 'application/ld+json' ) );
}
