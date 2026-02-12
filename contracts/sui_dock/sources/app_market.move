#[allow(duplicate_alias)]
module sui_dock::app_market {
    use std::option;
    use std::option::Option;
    use std::string::String;
    use sui::coin;
    use sui::coin::Coin;
    use sui::event;
    use sui::object;
    use sui::object::ID;
    use sui::object::UID;
    use sui::sui::SUI;
    use sui::transfer;
    use sui::tx_context;
    use sui::tx_context::TxContext;
    use sui_dock::blacklist;
    use sui_dock::blacklist::Blacklist;
    use sui_dock::config;
    use sui_dock::config::Config;

    const E_NOT_OWNER: u64 = 1;
    const E_INSUFFICIENT_STAKE: u64 = 2;
    const E_ALREADY_DELISTED: u64 = 3;
    const E_LISTING_NOT_DELISTED: u64 = 4;
    const E_STAKE_ALREADY_WITHDRAWN: u64 = 5;
    const E_BLACKLISTED: u64 = 6;

    const STATUS_ACTIVE: u8 = 0;
    const STATUS_DELISTED: u8 = 1;

    public struct AppListing has key {
        id: UID,
        owner: address,
        name: String,
        description: String,
        icon_url: String,
        launch_url: String,
        category: String,
        stake_mist: u64,
        stake_coin: Option<Coin<SUI>>,
        status: u8,
        created_at_ts: u64,
    }

    public struct AppPublished has copy, drop {
        app_id: ID,
        owner: address,
        stake_mist: u64,
        created_at_ts: u64,
    }

    public struct AppDelisted has copy, drop {
        app_id: ID,
        owner: address,
    }

    public struct StakeDeposited has copy, drop {
        app_id: ID,
        owner: address,
        stake_mist: u64,
    }

    public struct StakeWithdrawn has copy, drop {
        app_id: ID,
        owner: address,
        stake_mist: u64,
    }

    #[allow(lint(self_transfer))]
    public fun publish_app(
        config: &Config,
        name: String,
        description: String,
        icon_url: String,
        launch_url: String,
        category: String,
        mut stake_payment: Coin<SUI>,
        ctx: &mut TxContext,
    ) {
        let required_stake = config::listing_stake_amount(config);
        let sender = tx_context::sender(ctx);
        let stake_payment_value = coin::value(&stake_payment);

        assert!(stake_payment_value >= required_stake, E_INSUFFICIENT_STAKE);

        let stake_coin = if (stake_payment_value > required_stake) {
            let locked = coin::split(&mut stake_payment, required_stake, ctx);
            transfer::public_transfer(stake_payment, sender);
            locked
        } else {
            stake_payment
        };

        let created_at_ts = tx_context::epoch(ctx);

        let listing = AppListing {
            id: object::new(ctx),
            owner: sender,
            name,
            description,
            icon_url,
            launch_url,
            category,
            stake_mist: required_stake,
            stake_coin: option::some(stake_coin),
            status: STATUS_ACTIVE,
            created_at_ts,
        };

        let app_id = object::id(&listing);

        event::emit(StakeDeposited {
            app_id,
            owner: sender,
            stake_mist: required_stake,
        });

        event::emit(AppPublished {
            app_id,
            owner: sender,
            stake_mist: required_stake,
            created_at_ts,
        });

        transfer::share_object(listing);
    }

    public fun delist_app(listing: &mut AppListing, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(listing.owner == sender, E_NOT_OWNER);
        assert!(listing.status == STATUS_ACTIVE, E_ALREADY_DELISTED);

        listing.status = STATUS_DELISTED;

        event::emit(AppDelisted {
            app_id: object::id(listing),
            owner: sender,
        });
    }

    #[allow(lint(self_transfer))]
    public fun withdraw_stake(listing: &mut AppListing, blacklist: &Blacklist, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(listing.owner == sender, E_NOT_OWNER);
        assert!(listing.status == STATUS_DELISTED, E_LISTING_NOT_DELISTED);
        assert!(!blacklist::is_blocked(blacklist, sender), E_BLACKLISTED);
        assert!(!option::is_none(&listing.stake_coin), E_STAKE_ALREADY_WITHDRAWN);

        let stake = option::extract(&mut listing.stake_coin);

        event::emit(StakeWithdrawn {
            app_id: object::id(listing),
            owner: sender,
            stake_mist: listing.stake_mist,
        });

        transfer::public_transfer(stake, sender);
    }

    public fun owner(listing: &AppListing): address {
        listing.owner
    }

    public fun status(listing: &AppListing): u8 {
        listing.status
    }

    public fun status_active(): u8 {
        STATUS_ACTIVE
    }

    public fun status_delisted(): u8 {
        STATUS_DELISTED
    }
}
