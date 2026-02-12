#[allow(duplicate_alias)]
module sui_dock::blacklist {
    use sui::event;
    use sui::object;
    use sui::object::UID;
    use sui::transfer;
    use sui::tx_context::TxContext;
    use sui::vec_set;
    use sui::vec_set::VecSet;
    use sui_dock::admin::AdminCap;

    public struct Blacklist has key {
        id: UID,
        blocked: VecSet<address>,
    }

    public struct BlacklistUpdated has copy, drop {
        account: address,
        blocked: bool,
    }

    public(package) fun new(ctx: &mut TxContext): Blacklist {
        Blacklist {
            id: object::new(ctx),
            blocked: vec_set::empty<address>(),
        }
    }

    public(package) fun share(blacklist: Blacklist) {
        transfer::share_object(blacklist);
    }

    public fun set_blacklist(_admin_cap: &AdminCap, blacklist: &mut Blacklist, account: address, blocked: bool) {
        if (blocked) {
            if (!vec_set::contains(&blacklist.blocked, &account)) {
                vec_set::insert(&mut blacklist.blocked, account);
            }
        } else {
            if (vec_set::contains(&blacklist.blocked, &account)) {
                vec_set::remove(&mut blacklist.blocked, &account);
            }
        };

        event::emit(BlacklistUpdated { account, blocked });
    }

    public fun is_blocked(blacklist: &Blacklist, account: address): bool {
        vec_set::contains(&blacklist.blocked, &account)
    }
}
