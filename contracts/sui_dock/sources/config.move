#[allow(duplicate_alias)]
module sui_dock::config {
    use sui::event;
    use sui::object;
    use sui::object::UID;
    use sui::transfer;
    use sui::tx_context;
    use sui::tx_context::TxContext;
    use sui_dock::admin;
    use sui_dock::admin::AdminCap;
    use sui_dock::blacklist;

    const E_INVALID_STAKE_AMOUNT: u64 = 1;

    public struct Config has key {
        id: UID,
        listing_stake_amount: u64,
    }

    public struct StakeAmountUpdated has copy, drop {
        amount: u64,
    }

    fun init(ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);

        let admin_cap = admin::new(ctx);
        let config = Config {
            id: object::new(ctx),
            listing_stake_amount: 10_000_000_000,
        };
        let blacklist = blacklist::new(ctx);

        transfer::public_transfer(admin_cap, sender);
        transfer::share_object(config);
        blacklist::share(blacklist);
    }

    public fun set_listing_stake_amount(_admin_cap: &AdminCap, config: &mut Config, amount: u64) {
        assert!(amount > 0, E_INVALID_STAKE_AMOUNT);
        config.listing_stake_amount = amount;
        event::emit(StakeAmountUpdated { amount });
    }

    public fun listing_stake_amount(config: &Config): u64 {
        config.listing_stake_amount
    }
}
