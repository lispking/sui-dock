#[test_only]
module sui_dock::sui_dock_tests {
    use sui_dock::app_market;
    use sui_dock::task_board;

    #[test]
    fun task_status_constants_are_stable() {
        assert!(task_board::status_open() == 0, 0);
        assert!(task_board::status_claimed() == 1, 1);
        assert!(task_board::status_completed() == 2, 2);
        assert!(task_board::status_released() == 3, 3);
        assert!(task_board::status_cancelled() == 4, 4);
    }

    #[test]
    fun listing_status_constants_are_stable() {
        assert!(app_market::status_active() == 0, 10);
        assert!(app_market::status_delisted() == 1, 11);
    }
}
