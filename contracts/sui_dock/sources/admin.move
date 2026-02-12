#[allow(duplicate_alias)]
module sui_dock::admin {
    use sui::object;
    use sui::object::UID;
    use sui::tx_context::TxContext;

    public struct AdminCap has key, store {
        id: UID,
    }

    public(package) fun new(ctx: &mut TxContext): AdminCap {
        AdminCap { id: object::new(ctx) }
    }
}
