#[allow(duplicate_alias)]
module sui_dock::task_board {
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

    const E_NOT_CREATOR: u64 = 1;
    const E_NOT_CLAIMER: u64 = 2;
    const E_TASK_NOT_OPEN: u64 = 3;
    const E_TASK_NOT_CLAIMED: u64 = 4;
    const E_TASK_NOT_COMPLETED: u64 = 5;
    const E_INVALID_STATE: u64 = 6;

    const STATUS_OPEN: u8 = 0;
    const STATUS_CLAIMED: u8 = 1;
    const STATUS_COMPLETED: u8 = 2;
    const STATUS_RELEASED: u8 = 3;
    const STATUS_CANCELLED: u8 = 4;

    public struct Task has key {
        id: UID,
        creator: address,
        claimer: Option<address>,
        title: String,
        description: String,
        reward_mist: u64,
        escrowed_reward: Option<Coin<SUI>>,
        deadline_ts: Option<u64>,
        status: u8,
        created_at_ts: u64,
    }

    public struct TaskCreated has copy, drop {
        task_id: ID,
        creator: address,
        reward_mist: u64,
        created_at_ts: u64,
    }

    public struct TaskClaimed has copy, drop {
        task_id: ID,
        claimer: address,
    }

    public struct TaskCompleted has copy, drop {
        task_id: ID,
        claimer: address,
    }

    public struct TaskRewardReleased has copy, drop {
        task_id: ID,
        creator: address,
        claimer: address,
        reward_mist: u64,
    }

    public fun create_task(
        title: String,
        description: String,
        deadline_ts: Option<u64>,
        reward: Coin<SUI>,
        ctx: &mut TxContext,
    ) {
        let sender = tx_context::sender(ctx);
        let reward_mist = coin::value(&reward);
        let created_at_ts = tx_context::epoch(ctx);

        let task = Task {
            id: object::new(ctx),
            creator: sender,
            claimer: option::none<address>(),
            title,
            description,
            reward_mist,
            escrowed_reward: option::some(reward),
            deadline_ts,
            status: STATUS_OPEN,
            created_at_ts,
        };

        let task_id = object::id(&task);

        event::emit(TaskCreated {
            task_id,
            creator: sender,
            reward_mist,
            created_at_ts,
        });

        transfer::share_object(task);
    }

    public fun claim_task(task: &mut Task, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(task.status == STATUS_OPEN, E_TASK_NOT_OPEN);

        task.claimer = option::some(sender);
        task.status = STATUS_CLAIMED;

        event::emit(TaskClaimed {
            task_id: object::id(task),
            claimer: sender,
        });
    }

    public fun mark_task_completed(task: &mut Task, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(task.status == STATUS_CLAIMED, E_TASK_NOT_CLAIMED);
        assert!(!option::is_none(&task.claimer), E_INVALID_STATE);

        let claimer = *option::borrow(&task.claimer);
        assert!(claimer == sender, E_NOT_CLAIMER);

        task.status = STATUS_COMPLETED;

        event::emit(TaskCompleted {
            task_id: object::id(task),
            claimer: sender,
        });
    }

    public fun confirm_task_and_release(task: &mut Task, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(task.creator == sender, E_NOT_CREATOR);
        assert!(task.status == STATUS_COMPLETED, E_TASK_NOT_COMPLETED);
        assert!(!option::is_none(&task.claimer), E_INVALID_STATE);
        assert!(!option::is_none(&task.escrowed_reward), E_INVALID_STATE);

        let claimer = *option::borrow(&task.claimer);
        let reward = option::extract(&mut task.escrowed_reward);

        task.status = STATUS_RELEASED;

        event::emit(TaskRewardReleased {
            task_id: object::id(task),
            creator: sender,
            claimer,
            reward_mist: task.reward_mist,
        });

        transfer::public_transfer(reward, claimer);
    }

    #[allow(lint(self_transfer))]
    public fun cancel_task(task: &mut Task, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        assert!(task.creator == sender, E_NOT_CREATOR);
        assert!(task.status == STATUS_OPEN, E_TASK_NOT_OPEN);
        assert!(!option::is_none(&task.escrowed_reward), E_INVALID_STATE);

        let reward = option::extract(&mut task.escrowed_reward);
        task.status = STATUS_CANCELLED;
        transfer::public_transfer(reward, sender);
    }

    public fun status(task: &Task): u8 {
        task.status
    }

    public fun status_open(): u8 {
        STATUS_OPEN
    }

    public fun status_claimed(): u8 {
        STATUS_CLAIMED
    }

    public fun status_completed(): u8 {
        STATUS_COMPLETED
    }

    public fun status_released(): u8 {
        STATUS_RELEASED
    }

    public fun status_cancelled(): u8 {
        STATUS_CANCELLED
    }
}
