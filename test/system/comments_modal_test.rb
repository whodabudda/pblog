require "application_system_test_case"

# Optional browser smoke: skipped by default until Chrome/driver is available in your environment.
# Run explicitly: RUN_SYSTEM_TESTS=1 bin/rails test test/system/comments_modal_test.rb
class CommentsModalTest < ApplicationSystemTestCase
  setup do
    skip "Set RUN_SYSTEM_TESTS=1 to run browser smoke tests" unless ENV["RUN_SYSTEM_TESTS"]
    @content = commentable_contents(:one)
    sign_in_blogger
  end

  test "show_by_id page loads with modal shell" do
    visit commentable_contents_show_by_id_path(id: @content.id)
    assert_selector "#pblogModal", visible: :all
    assert_selector "#pblog-modal-body", visible: :all
  end
end
