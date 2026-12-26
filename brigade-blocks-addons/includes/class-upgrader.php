<?php
/**
 * Version upgrades and data migrations.
 *
 * Backward-compatibility rule: never rename a block, remove an attribute, or change stored
 * data without a migration registered here (server data) or a block.json `deprecated`
 * entry (block markup/attributes). Migrations run once, in version order, on the first
 * admin request after an update.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Upgrader.
 */
class Upgrader {

	const OPTION = 'wpbb_version';

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_init', array( $this, 'maybe_upgrade' ) );
	}

	/**
	 * Migrations keyed by the version that introduces them.
	 *
	 * @return array<string, callable>
	 */
	private function migrations() {
		/**
		 * Filter migrations. Each callback runs once when upgrading past its version.
		 *
		 * @param array $migrations version => callable.
		 */
		return apply_filters( 'wpbb_migrations', array() );
	}

	/**
	 * Run pending migrations and store the new version.
	 *
	 * @return void
	 */
	public function maybe_upgrade() {
		$installed = get_option( self::OPTION, '0.0.0' );
		if ( version_compare( $installed, WPBB_VERSION, '>=' ) ) {
			return;
		}

		$migrations = $this->migrations();
		uksort( $migrations, 'version_compare' );
		foreach ( $migrations as $version => $callback ) {
			if ( version_compare( $installed, $version, '<' ) && version_compare( $version, WPBB_VERSION, '<=' ) && is_callable( $callback ) ) {
				call_user_func( $callback, $installed );
			}
		}

		update_option( self::OPTION, WPBB_VERSION );

		/**
		 * Fires after an upgrade completes.
		 *
		 * @param string $from Previously installed version.
		 * @param string $to   New version.
		 */
		do_action( 'wpbb_upgraded', $installed, WPBB_VERSION );
	}
}
